import { useState } from 'react';

// ============================================================================
// PARTIE 1 : LES PROPS (L'hwayj li jabhom had l'composant mn 3nd CodeEditor)
// ============================================================================
// - files: L'Objet li fih smyat les fichiers w l'code li wsthom.
// - activeFile: Smyt l'fichier li m7loul db w kanchoufoh f l'ecran.
// - setActiveFile: L'fonction li katbdel l'fichier l'm7loul mni kanklickiw 3la chi wahed.
// - onAddFile: L'fonction (Facteur) li katsifet smyt l'fichier jdid l CodeEditor bach yzido f la mémoire.
function FileExplorer({ files, activeFile, setActiveFile, onAddFile }) {
  
  // ============================================================================
  // PARTIE 2 : LE STATE LOCAL (La mémoire dyal had l'Barre bo7dha)
  // ============================================================================
  // 'isAddingNew': Wach l'user wrek 3la l'bouton '+' w bgha yzid fichier db? (True wla False)
  const [isAddingNew, setIsAddingNew] = useState(false);
  // 'newFileName': L'ktaba li kaykteb l'user f l'mrebba3 (Input) mni kaybghi ysmiy fichier jdid
  const [newFileName, setNewFileName] = useState("");

  // ============================================================================
  // PARTIE 3 : LA LOGIQUE (Chno kayw9e3 mni kankteb smyt fichier jdid)
  // ============================================================================
  const handleCreateFile = (e) => {
    // 1. Ila l'user wrek 3la "Entrée" f l'clavier, w makhllach l'blassa khawya
    if (e.key === 'Enter' && newFileName.trim() !== "") {
      let finalName = newFileName.trim(); // Kanms7ou les espaces mn jnab
      
      // Ila nsa maktbch l'extension (bhal .py wla .xml), kanzidou lih .py bo7dna b defaut
      if (!finalName.includes('.')) finalName += '.py'; 
      
      // Kansifto smya jdida l CodeEditor bach yssayb l'fichier d bsseh
      onAddFile(finalName); 
      
      // Kantsddou l'mrebba3 d l'ktaba w kanms7ou dakchi li fih bach ywjed l'mra jaya
      setIsAddingNew(false);
      setNewFileName("");
      
    // 2. Ila l'user wrek 3la "Escape" (Echap) f l'clavier, bgha y-annuler l'khedma
    } else if (e.key === 'Escape') {
      setIsAddingNew(false); // Sdd l'mrebba3 bla matzid walo
      setNewFileName("");
    }
  };

  // ============================================================================
  // PARTIE 4 : L'AFFICHAGE (L'interface HTML / CSS)
  // ============================================================================
  return (
    // L'Boite k7la li chadda lissr kamel (width: 220px)
    <div style={{ width: '220px', backgroundColor: '#252526', borderRight: '1px solid #333', display: 'flex', flexDirection: 'column' }}>
      
      {/* --- 4.1. L'ENTÊTE (Top Bar d l'Explorer) --- */}
      {/* Fiha l'kellma "EXPLORER" w l'bouton "+" */}
      <div style={{ padding: '10px', fontSize: '11px', fontWeight: 'bold', color: '#888', letterSpacing: '1px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span>EXPLORER</span>
        {/* Mni katklicki 3la '+', kan-rddou 'isAddingNew' True bach yban l'Input */}
        <span style={{ cursor: 'pointer', fontSize: '14px', color: '#fff' }} onClick={() => setIsAddingNew(true)} title="New File">+</span>
      </div>

      {/* --- 4.2. LA LISTE DES FICHIERS --- */}
      <div style={{ flexGrow: 1, overflowY: 'auto' }}>
        
        {/* Kan-dourou (map) 3la ga3 l'fichiers li kaynin f 'files' */}
        {Object.keys(files).map((fileName) => (
          <div 
            key={fileName}
            onClick={() => setActiveFile(fileName)} // Mni kanklicki, kaywlli hwa l'activeFile
            style={{ 
              padding: '6px 15px', 
              fontSize: '13px', 
              cursor: 'pointer',
              // Dynamic CSS: Ila kan had l'fichier hwa li m7loul db, lwno b rmadi mghlouq w dir lih kht zre9 f lissr
              backgroundColor: activeFile === fileName ? '#37373d' : 'transparent',
              color: activeFile === fileName ? '#fff' : '#ccc',
              borderLeft: activeFile === fileName ? '3px solid #007acc' : '3px solid transparent'
            }}
          >
            📄 {fileName}
          </div>
        ))}

        {/* --- 4.3. L'INPUT DYAL AJOUT FICHIER --- */}
        {/* Had l'Input makaybanch dima. Kayban GHIR ila klickiw 3la l'bouton '+' (isAddingNew = true) */}
        {isAddingNew && (
          <div style={{ padding: '6px 15px' }}>
            <input 
              autoFocus // Kanch3lo fih la souris automatique
              type="text" 
              value={newFileName} // L'ktaba mrbouta b l'state
              onChange={(e) => setNewFileName(e.target.value)} // Ay 7arf tzad kayssjel f l'state
              onKeyDown={handleCreateFile} // Kantsnnaw wach ywrek 3la Enter wla Escape
              onBlur={() => setIsAddingNew(false)} // Ila l'user klicki f blassa khra (khaarij l'input), kaytsdd bo7do
              placeholder="name.py"
              style={{ width: '100%', backgroundColor: '#3c3c3c', color: '#fff', border: '1px solid #007acc', outline: 'none', padding: '2px 5px', fontSize: '13px' }}
            />
          </div>
        )}
      </div>
    </div>
  );
}

export default FileExplorer;