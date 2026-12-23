import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { deferredReportOutputs } from '../ingest.js';
import { postTimeseriesAttach } from '../downsample.js';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'tc-k6-'));
const read = (dir, name) => JSON.parse(fs.readFileSync(path.join(dir, name), 'utf8'));

test('without a key the run report is written for the CLI to upload', () => {
  const out = deferredReportOutputs({ TESTCHIMP_UPLOAD_DIR: '/d' }, { runId: 'r-1', report: {} });
  assert.deepEqual(Object.keys(out), ['/d/report.json']);
  assert.equal(JSON.parse(out['/d/report.json']).runId, 'r-1');
});

test('a key still posts directly', () => {
  assert.equal(deferredReportOutputs({ TESTCHIMP_UPLOAD_DIR: '/d', TESTCHIMP_API_KEY: 'k' }, {}), null);
  assert.equal(deferredReportOutputs({}, {}), null);
});

test('without a key the timeseries is written, not posted', async () => {
  const dir = tmp();
  const result = await postTimeseriesAttach({ TESTCHIMP_UPLOAD_DIR: dir }, 'r-1', { points: [{ t: 1 }] });
  assert.equal(result.reason, 'deferred');
  assert.equal(read(dir, 'timeseries.json').runId, 'r-1');
});

