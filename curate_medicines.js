import fs from 'fs';
import google from 'googlethis';

const DATA_FILE = 'data.json';

const curatedList = [
  // Fever & Pain
  { name: 'Dolo 650 Tablet', uses: 'Fever, Pain', type: 'Tablet', manufacturer: 'Micro Labs', price: 30.50, composition: 'Paracetamol 650mg' },
  { name: 'Crocin Advance Tablet', uses: 'Fever, Pain', type: 'Tablet', manufacturer: 'GSK', price: 15.00, composition: 'Paracetamol 500mg' },
  { name: 'Combiflam Tablet', uses: 'Fever, Pain', type: 'Tablet', manufacturer: 'Sanofi', price: 45.00, composition: 'Ibuprofen + Paracetamol' },
  { name: 'Meftal-Spas Tablet', uses: 'Pain, Cramps', type: 'Tablet', manufacturer: 'Blue Cross', price: 46.00, composition: 'Mefenamic Acid + Dicyclomine' },
  { name: 'Zerodol-SP Tablet', uses: 'Pain, Swelling', type: 'Tablet', manufacturer: 'Ipca', price: 110.00, composition: 'Aceclofenac + Paracetamol + Serratiopeptidase' },
  { name: 'Saridon Tablet', uses: 'Headache, Pain, Migraine', type: 'Tablet', manufacturer: 'Bayer', price: 40.00, composition: 'Paracetamol + Propyphenazone + Caffeine' },
  // Migraine
  { name: 'Vasograin Tablet', uses: 'Migraine, Headache', type: 'Tablet', manufacturer: 'Cadila', price: 120.00, composition: 'Ergotamine + Caffeine + Paracetamol + Prochlorperazine' },
  { name: 'Migranil Tablet', uses: 'Migraine, Headache', type: 'Tablet', manufacturer: 'Inga', price: 55.00, composition: 'Ergotamine + Caffeine + Belladonna + Paracetamol' },
  { name: 'Headset Tablet', uses: 'Migraine, Headache', type: 'Tablet', manufacturer: 'Lupin', price: 95.00, composition: 'Sumatriptan + Naproxen' },
  { name: 'Naprosyn 500 Tablet', uses: 'Migraine, Pain', type: 'Tablet', manufacturer: 'RPG', price: 85.00, composition: 'Naproxen 500mg' },
  // Cold & Cough
  { name: 'Allegra 120mg Tablet', uses: 'Cold, Allergy', type: 'Tablet', manufacturer: 'Sanofi', price: 200.00, composition: 'Fexofenadine' },
  { name: 'Cheston Cold Tablet', uses: 'Cold, Cough', type: 'Tablet', manufacturer: 'Cipla', price: 45.00, composition: 'Cetirizine + Phenylephrine + Paracetamol' },
  { name: 'Alex Syrup', uses: 'Cold, Cough', type: 'Syrup', manufacturer: 'Glenmark', price: 120.00, composition: 'Dextromethorphan + Phenylephrine + Chlorpheniramine' },
  { name: 'Montair LC Tablet', uses: 'Cold, Allergy', type: 'Tablet', manufacturer: 'Cipla', price: 185.00, composition: 'Montelukast + Levocetirizine' },
  { name: 'Honitus Syrup', uses: 'Cold, Cough', type: 'Syrup', manufacturer: 'Dabur', price: 95.00, composition: 'Herbal Cough Remedy' },
  // Acidity & Digestion
  { name: 'Pan 40 Tablet', uses: 'Acidity, Gas, Stomach', type: 'Tablet', manufacturer: 'Alkem', price: 140.00, composition: 'Pantoprazole 40mg' },
  { name: 'Omez 20 Capsule', uses: 'Acidity, Gas, Stomach', type: 'Capsule', manufacturer: 'Dr Reddys', price: 55.00, composition: 'Omeprazole 20mg' },
  { name: 'Rantac 150 Tablet', uses: 'Acidity, Gas, Stomach', type: 'Tablet', manufacturer: 'JBM', price: 35.00, composition: 'Ranitidine 150mg' },
  { name: 'Digene Gel', uses: 'Acidity, Gas, Stomach', type: 'Syrup', manufacturer: 'Abbott', price: 135.00, composition: 'Magnesium Hydroxide + Simethicone' },
  // Diabetes
  { name: 'Glycomet 500 Tablet', uses: 'Diabetes', type: 'Tablet', manufacturer: 'USV', price: 50.00, composition: 'Metformin 500mg' },
  { name: 'Galvus Met 50/500 Tablet', uses: 'Diabetes', type: 'Tablet', manufacturer: 'Novartis', price: 290.00, composition: 'Vildagliptin + Metformin' },
  { name: 'Amaryl 1mg Tablet', uses: 'Diabetes', type: 'Tablet', manufacturer: 'Sanofi', price: 150.00, composition: 'Glimepiride 1mg' },
  { name: 'Janumet 50/500 Tablet', uses: 'Diabetes', type: 'Tablet', manufacturer: 'MSD', price: 350.00, composition: 'Sitagliptin + Metformin' },
  { name: 'Jardiance 50mg Tablet', uses: 'Diabetes', type: 'Tablet', manufacturer: 'Boehringer Ingelheim', price: 450.00, composition: 'Empagliflozin 50mg' },
  // Hypertension/Cardiac
  { name: 'Telmikind 40 Tablet', uses: 'Hypertension, Cardiac, BP', type: 'Tablet', manufacturer: 'Mankind', price: 55.00, composition: 'Telmisartan 40mg' },
  { name: 'Amlokind-AT Tablet', uses: 'Hypertension, Cardiac, BP', type: 'Tablet', manufacturer: 'Mankind', price: 40.00, composition: 'Amlodipine + Atenolol' },
  { name: 'Concor 5 Tablet', uses: 'Hypertension, Cardiac, BP', type: 'Tablet', manufacturer: 'Merck', price: 95.00, composition: 'Bisoprolol 5mg' },
  { name: 'Tazloc 40 Tablet', uses: 'Hypertension, Cardiac, BP', type: 'Tablet', manufacturer: 'USV', price: 80.00, composition: 'Telmisartan 40mg' },
  // Asthma
  { name: 'Asthalin Inhaler', uses: 'Asthma, COPD', type: 'Inhaler', manufacturer: 'Cipla', price: 150.00, composition: 'Salbutamol' },
  { name: 'Foracort 200 Inhaler', uses: 'Asthma, COPD', type: 'Inhaler', manufacturer: 'Cipla', price: 380.00, composition: 'Formoterol + Budesonide' },
  { name: 'Duolin Inhaler', uses: 'Asthma, COPD', type: 'Inhaler', manufacturer: 'Cipla', price: 320.00, composition: 'Levosalbutamol + Ipratropium' },
  // Thyroid
  { name: 'Thyronorm 50mcg Tablet', uses: 'Thyroid', type: 'Tablet', manufacturer: 'Abbott', price: 140.00, composition: 'Thyroxine Sodium 50mcg' },
  { name: 'Eltroxin 50mcg Tablet', uses: 'Thyroid', type: 'Tablet', manufacturer: 'GSK', price: 120.00, composition: 'Thyroxine Sodium 50mcg' }
];

async function main() {
    console.log('Reading data.json...');
    let db = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
    
    console.log(`Scraping real Google Images for curated list of ${curatedList.length} medicines...`);
    
    // Ensure we don't mess up IDs
    let maxId = db.medicines.reduce((max, m) => Math.max(max, parseInt(m.id || 0)), 0);

    for (let i = 0; i < curatedList.length; i++) {
        let med = curatedList[i];
        
        try {
            console.log(`Fetching image for ${med.name}...`);
            const images = await google.image(`${med.name} medicine package india 1mg`, { safe: false });
            
            if (images && images.length > 0) {
                const goodImage = images.find(img => img.url && img.url.startsWith('http') && !img.url.includes('svg'));
                if (goodImage) {
                    med.image_url = goodImage.url;
                    console.log(`[Success] -> ${goodImage.url}`);
                } else {
                    console.log(`[Failed] No valid URL for ${med.name}`);
                }
            } else {
                console.log(`[Failed] No images found for ${med.name}`);
            }
        } catch (err) {
            console.error(`[Error] Fetching ${med.name}:`, err.message);
        }
        
        med.id = ++maxId;
        // Apply random delay between 300ms and 800ms
        await new Promise(r => setTimeout(r, Math.random() * 500 + 300));
    }
    
    // We prepend it so they are shown on the VERY FIRST page
    db.medicines = [...curatedList, ...db.medicines];
    
    fs.writeFileSync(DATA_FILE, JSON.stringify(db, null, 2));
    console.log('Successfully updated data.json with Curated Medicines!');
}

main();
