// Usage: set MONGODB_URI and run `node scripts/fix_program_names.js`
// This will strip leading "<PROGRAMCODE> - " from programName when it matches programCode.

const mongoose = require('mongoose');
const Program = require('../database/Programs');

async function main(){
  const uri = process.env.MONGODB_URI;
  if(!uri){
    console.error('Please set MONGODB_URI environment variable with your connection string.');
    process.exit(1);
  }

  await mongoose.connect(uri, { useNewUrlParser: true, useUnifiedTopology: true });
  console.log('Connected to DB');

  const programs = await Program.find();
  let changed = 0;
  for(const p of programs){
    if(p.programCode && p.programName){
      const prefix = `${p.programCode} - `;
      if(p.programName.startsWith(prefix)){
        p.programName = p.programName.slice(prefix.length);
        await p.save();
        changed++;
        console.log(`Updated program ${p._id}: set programName="${p.programName}"`);
      }
    }
  }

  console.log(`Done. Updated ${changed} documents.`);
  await mongoose.disconnect();
}

main().catch(err=>{ console.error(err); process.exit(2); });
