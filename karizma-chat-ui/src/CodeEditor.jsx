import { useEffect } from 'react';
import Editor from '@monaco-editor/react';
import axios from 'axios';
import FileExplorer from './FileExplorer'; 

// ============================================================================
// PARTIE 1 : LES PROPS (L'm3lomat li jayin mn App.jsx)
// ============================================================================
// files: Les fichiers kamlin. setFiles: Bach nbdlouhom. 
// activeFile: L'fichier li m7loul db. setActiveFile: Bach nbdlo l'fichier l'm7loul.
function CodeEditor({ files, setFiles, activeFile, setActiveFile }) {
  
  // ============================================================================
  // PARTIE 2 : LES FONCTIONS DYAL L'EDITOR
  // ============================================================================
  
  // 1. Katbdel loun d l'code (Syntax Highlighting) 3la hssab smyt l'fichier
  const getFileLanguage = (fileName) => {
    if (fileName.endsWith('.xml')) return 'xml';
    if (fileName.endsWith('.js')) return 'javascript';
    if (fileName.endsWith('.css')) return 'css';
    return 'python'; // Par défaut
  };

  // 2. Katsauvegardi ay 7arf tktb f l'Editor wsst la mémoire (files)
  const handleEditorChange = (newValue) => {
    setFiles({ ...files, [activeFile]: newValue });
  };

  // 3. Kat-creer fichier jdid mni l'user kaysaybo f FileExplorer
  const handleAddFile = (newFileName) => {
    setFiles({ ...files, [newFileName]: "# Jdid: " + newFileName + "\n" });
    setActiveFile(newFileName);
  };

  // ============================================================================
  // PARTIE 3 : LA LOGIQUE DYAL COPILOT (Auto-complete)
  // ============================================================================
  // Had l'fonction katkhdem mra we7da mni kay-chargi l'Editor
  const handleEditorDidMount = (editor, monaco) => {
    let timeoutId = null; // Compteur dyal Debounce
    
    // Kan-déclariw l'moteur d l'Auto-complete l'Python
    monaco.languages.registerInlineCompletionsProvider('python', {
      provideInlineCompletions: async (model, position, context, token) => {
        return new Promise((resolve) => {
          
          // Ila mazal kaykteb, nssnnaw
          if (timeoutId) clearTimeout(timeoutId);
          
          // Kantsnnaw 500ms 3ad n-sowlo l'Backend bach man-tiy7ouch l'API
          timeoutId = setTimeout(async () => {
            if (token.isCancellationRequested) return resolve({ items: [] });
            
            try {
              // Kanjibou l'code mn l'bdaya hta l'blassa fin 7bassat la souris
              const textUntilPosition = model.getValueInRange({
                startLineNumber: 1, startColumn: 1,
                endLineNumber: position.lineNumber, endColumn: position.column
              });
              
              // Kansifto l'code l FastAPI
              const response = await axios.post('http://localhost:8000/autocomplete', {
                code_prefix: textUntilPosition || ""
              });
              
              const suggestion = response.data.completion;
              
              // Ila jab lina l'AI chi kmaalatt, kan-affichiwha b l'rmadi (Ghost text)
              if (suggestion && suggestion.trim() !== "") {
                resolve({
                  items: [{
                    insertText: suggestion,
                    range: new monaco.Range(
                      position.lineNumber, position.column,
                      position.lineNumber, position.column
                    )
                  }]
                });
              } else {
                resolve({ items: [] }); // Makayn walo
              }
            } catch (err) {
              resolve({ items: [] }); // Ila w93at erreur, myti7ch l'Editor
            }
          }, 500); 
        });
      },
      // Fonction khawya bach maycrachich Monaco
      freeInlineCompletions: () => {}
    });
  };

  // ============================================================================
  // PARTIE 4 : L'AFFICHAGE W L'HTML (UI)
  // ============================================================================
  return (
    // L'Container lkbir
    <div style={{ width: '100%', height: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: '#1e1e1e' }}>
      
      {/* Header sghir */}
      <div style={{ padding: '10px 15px', backgroundColor: '#333333', color: '#fff', fontSize: '13px', fontWeight: 'bold' }}>
        KARIZMA ONE IDE - COPILOT ENABLED ✨
      </div>

      {/* L'Espace m9ssoum 3la jouj */}
      <div style={{ display: 'flex', flexGrow: 1, overflow: 'hidden' }}>
        
        {/* --- LISSR : L'EXPLORER DYAL LES FICHIERS --- */}
        <FileExplorer 
          files={files} 
          activeFile={activeFile} 
          setActiveFile={setActiveFile} 
          onAddFile={handleAddFile} 
        />

        {/* --- LIMEN : MONACO EDITOR --- */}
        <div style={{ flexGrow: 1 }}>
          <Editor
            height="100%"
            theme="vs-dark"
            language={getFileLanguage(activeFile)} 
            value={files[activeFile]} 
            onChange={handleEditorChange} 
            onMount={handleEditorDidMount} 
            options={{
              minimap: { enabled: false }, // Mkhbiyin l'map dyal l'code
              fontSize: 14,
              inlineSuggest: { enabled: true, mode: 'prefix' }, // Ssarout li kay-activi Ghost Text
              suggestOnTriggerCharacters: true,
              quickSuggestions: true,
            }}
          />
        </div>
      </div>
    </div>
  );
}

export default CodeEditor;