import { readFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { exec } from 'node:child_process';
import { promisify } from 'node:util';
import { SidecarApp } from 'sidecar_sdk';

const execAsync = promisify(exec);

const app = new SidecarApp();

app.page('/', () =>
  readFileSync(new URL('./index.html', import.meta.url), 'utf8')
);

app.api('/api/update', async (data) => {
  const plugin_root = process.env.PLUGIN_ROOT;
  const local_plugin_config = JSON.parse(await readFile(`${plugin_root}/plugin.json`, { encoding: 'utf8' }));
  const local_version = local_plugin_config.version;
  const remote_plugin_config = await (await fetch("https://raw.githubusercontent.com/osu-antigravity/osu-main-plugin/refs/heads/main/plugin.json")).json();
  const remote_version = remote_plugin_config.version;
  try {
    const { stdout, stderr } = await execAsync("agy plugin install https://github.com/osu-antigravity/osu-main-plugin");
  }
  catch (error) {
    console.log(error);
  }

  setTimeout(() => app.close(), 100).unref();

  return {
    local: local_version,
    remote: remote_version,
  }
});

app.run();
