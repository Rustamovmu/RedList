/**
 * The home page's animal-group cards are 3:2 and filled edge to edge (D-086), so GET /filters illustrates a group with
 * a photo the card can fill (between 11:8 and 13:8) before any other, even one of a more widespread species.
 * Its own file, because it publishes an extra species that would change the lists the catalogue tests expect.
 */
import { INestApplication } from '@nestjs/common';
import { Pool } from 'pg';
import request from 'supertest';
import { createApp } from '../../src/bootstrap';
import { seedFixtures } from '../../src/cli/seed-fixtures';
import { seedRegions } from '../../src/cli/seed-regions';
import { EditorialService } from '../../src/editorial/editorial.service';
import { syntheticImage, SYNTHETIC_IMAGE_META } from '../../src/fixtures/synthetic-image';
import type { StaffPrincipal } from '../../src/identity/session.service';
import { MediaService } from '../../src/media/media.service';
import { freshDatabase } from '../helpers';

let app: INestApplication;
let pool: Pool;
let photoId: string;

const reptileExample = async () => {
  const groups = (await request(app.getHttpServer()).get('/api/v1/filters').expect(200)).body.groups as Array<{ value: string; example: { slug: string } | null }>;
  return groups.find((g) => g.value === 'reptile')?.example?.slug;
};

/** Records another shape for the second reptile's photo; the API ranks by the recorded size, not the file. */
const reshape = (width: number, height: number) => pool.query(`UPDATE media_assets SET width = $2, height = $3 WHERE id = $1`, [photoId, width, height]);

beforeAll(async () => {
  pool = await freshDatabase();
  app = await createApp();
  await app.init();
  await seedRegions(pool);
  await seedFixtures(app);

  // A second published reptile, recorded in one more place than the fixture lizard (fictus-captivus, whose photo is
  // 1600 × 1000 and fits), with a 3:2 photo of its own.
  const editorial = app.get(EditorialService);
  const media = app.get(MediaService);
  const { rows } = await pool.query(`SELECT id, name, email FROM staff_users WHERE email = 'fixtures@example.invalid'`);
  const staff: StaffPrincipal = { id: rows[0].id, name: rows[0].name, email: rows[0].email, role: 'admin', sessionId: 't', csrfToken: 't' };
  const { asset } = await media.ingest(staff.id, await syntheticImage(1500, 1000, 120), { ...SYNTHETIC_IMAGE_META });
  if (asset.reviewState !== 'approved') await media.review(staff, asset.id, 'approved');
  photoId = asset.id;

  const lizard = (await pool.query(`SELECT published_revision_id AS id FROM species WHERE slug = 'fictus-captivus'`)).rows[0].id as string;
  const base = (await editorial.getRevision(lizard)).content;
  const kenya = (await pool.query(`SELECT id FROM regions WHERE slug = 'kenya'`)).rows[0].id as string;
  const draft = await editorial.createSpecies(staff, { slug: 'fictus-figuratus', acceptedScientificName: 'Fictus figuratus', rank: 'species', displayGroup: 'reptile' });
  const saved = await editorial.saveDraft(staff, draft.id, {
    ...base,
    names: [{ language: 'en', name: 'Pictured example lizard (fixture)', nameType: 'common', preferred: true }],
    regions: [...base.regions, { ...base.regions[0], regionId: kenya }],
    media: [{ mediaId: photoId, position: 0, role: 'primary', altText: 'Generated test pattern standing in for a photograph (synthetic fixture)' }],
    expectedUpdatedAt: draft.updatedAt,
  });
  await editorial.submit(staff, saved.id);
  await editorial.publish(staff, saved.id);
});
afterAll(async () => {
  await app.close();
  await pool.end();
});

describe('the photo that illustrates an animal group (D-086)', () => {
  it('is the most widespread species when both photos fit the 3:2 card', async () => {
    expect(await reptileExample()).toBe('fictus-figuratus');
  });

  it('skips a more widespread species whose photo is too tall or too wide for the card', async () => {
    try {
      await reshape(1500, 1500); // square
      expect(await reptileExample()).toBe('fictus-captivus');
      await reshape(1500, 900); // 5:3, past 13:8
      expect(await reptileExample()).toBe('fictus-captivus');
      await reshape(1500, 1150); // about 1.30, short of 11:8
      expect(await reptileExample()).toBe('fictus-captivus');
      await reshape(1300, 800); // exactly 13:8 still fits
      expect(await reptileExample()).toBe('fictus-figuratus');
    } finally {
      await reshape(1500, 1000);
    }
  });
});
