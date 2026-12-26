import {defineConfig} from 'vite';
import fs from 'node:fs';
import path from 'node:path';

export default defineConfig(({command})=>({
  base: process.env.VITE_BASE_PATH || (command === 'serve' ? '/' : '/UV-Consortium-Solutions-/'),
  plugins:[{
    name:'github-pages-clean-routes',
    apply:'build',
    closeBundle(){
      const out=path.resolve('dist');
      const html=fs.readFileSync(path.join(out,'index.html'),'utf8');
      for(const route of ['products','about','contact','admin']) {
        fs.mkdirSync(path.join(out,route),{recursive:true});
        fs.writeFileSync(path.join(out,route,'index.html'),html);
      }
      // CMS-created pages use the app's not-found entry when opened directly.
      fs.writeFileSync(path.join(out,'404.html'),html);
    },
  }],
}));
