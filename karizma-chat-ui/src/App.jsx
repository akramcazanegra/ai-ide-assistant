// ============================================================================
// PARTIE 1 : LES IMPORTS (Les bibliothèques w l'Composant dyal l'Editor)
// ============================================================================
import { useState } from 'react';
import axios from 'axios';
import '@chatscope/chat-ui-kit-styles/dist/default/styles.min.css';
import { MainContainer, ChatContainer, MessageList, Message, MessageInput, TypingIndicator } from '@chatscope/chat-ui-kit-react';
import CodeEditor from './CodeEditor'; 

function App() {
  
  // ============================================================================
  // PARTIE 2 : LA MÉMOIRE CENTRALE (State)
  // ============================================================================
  
  // 1. L'Historique dyal l'hdra f l'Chatbot
  const [messages, setMessages] = useState([{
      message: "Hello im Karizma AI, your coding assistant! Ask me to create or modify files in your project. For example: 'Create a new file named utils.py' or 'Add a function to models.py that returns all records.'",
      sender: "model", direction: "incoming"
  }]);
  const [isTyping, setIsTyping] = useState(false); // Wach l'AI kaykteb db?

  // 2. La Mémoire dyal les Fichiers (Lifted State - Jat hna bach l'AI ychoufha)
  const [files, setFiles] = useState({
    "models.py": "# Welcome to Karizma IDE\nclass KarizmaProject(models.Model):\n    _name = 'karizma.project'\n",
    "views.xml": "<?xml version=\"1.0\" encoding=\"utf-8\"?>\n<odoo>\n  \n</odoo>"
  });
  const [activeFile, setActiveFile] = useState("models.py"); // L'fichier li m7loul db

  // ============================================================================
  // PARTIE 3 : LA LOGIQUE PRINCIPALE (Mni l'user kaysifet message)
  // ============================================================================
  const handleSend = async (message) => {
    
    // 1. N-affichiw s2al dyal l'user f l'ecran
    const newMessage = { message: message, sender: "user", direction: "outgoing" };
    setMessages((prev) => [...prev, newMessage]);
    setIsTyping(true);

    try {
      // 2. Nwjdo l'historique bla l'message lowel (bach maytbloquach l'API)
      const historyToSend = [...messages, newMessage].slice(1).map((msg) => ({
        role: msg.sender, content: msg.message
      }));

      // 3. Nsifto l'historique + L'fichier m7loul + L'code li fih l'Backend
      const response = await axios.post('http://localhost:8000/chat', {
        history: historyToSend,
        current_file: activeFile,
        current_code: files[activeFile] || ""
      });

      if (response.data.error) {
        setMessages((prev) => [...prev, { message: "⚠️ Error: " + response.data.error, sender: "model", direction: "incoming" }]);
      } else {
        let botReply = response.data.reply;

        // --- ACTION 1 : CREATION D'UN FICHIER [CREATE_FILE: smya] ---
        const fileMatch = botReply.match(/\[CREATE_FILE:\s*([^\]]+)\]/);
        if (fileMatch) {
          const fileName = fileMatch[1].trim();
          setFiles(prev => ({ ...prev, [fileName]: "# Created by Karizma AI ✨\n" })); // Sayeb l'fichier
          setActiveFile(fileName); // 7ell l'fichier
          botReply = botReply.replace(fileMatch[0], '✅ Fichier saybto lik!'); // Mseh l'Action mn l'hdra
        }

        // --- ACTION 2 : MODIFICATION DYAL L'CODE [UPDATE_CODE]...[/UPDATE_CODE] ---
        const codeMatch = botReply.match(/\[UPDATE_CODE\]([\s\S]*?)\[\/UPDATE_CODE\]/);
        if (codeMatch) {
          const updatedCode = codeMatch[1].trim(); // Jbed l'code jdid
          setFiles(prev => ({ ...prev, [activeFile]: updatedCode })); // Appliqué l'code f l'Editor
          botReply = botReply.replace(codeMatch[0], `✨ Rany qaddit l'code dyal ${activeFile} kima tlbti!`); // Mseh l'Action
        }

        // --- ACTION 3 : AFFICHAGE DYAL L'HDRA LI BQAT ---
        if (botReply.trim() !== "") {
          setMessages((prev) => [...prev, { message: botReply.trim(), sender: "model", direction: "incoming" }]);
        }
      }
    } catch (error) {
      setMessages((prev) => [...prev, { message: "Erreur d'API.", sender: "model", direction: "incoming" }]);
    } finally {
      setIsTyping(false); // Tfi l'indicateur dyal l'ktaba
    }
  };

  // ============================================================================
  // PARTIE 4 : L'AFFICHAGE (L'interface visuelle / Layout)
  // ============================================================================
  return (
    // L'Container lkbir li chaded l'ecran kamel (Flexbox)
    <div style={{ display: 'flex', height: '100vh', width: '100vw', backgroundColor: '#1e1e1e', overflow: 'hidden' }}>
      
      {/* --- LISSR : L'IDE (Editor + File Explorer) --- */}
      <div style={{ flex: 1, height: '100%' }}>
        <CodeEditor 
          files={files} 
          setFiles={setFiles} 
          activeFile={activeFile} 
          setActiveFile={setActiveFile} 
        />
      </div>

      {/* --- LIMEN : L'CHATBOT --- */}
      <div style={{ width: '450px', flexShrink: 0, height: '100%', borderLeft: '1px solid #333' }}>
        <MainContainer style={{ height: '100%', width: '100%', border: 'none' }}>
          <ChatContainer>
            
            {/* L'historique d'Chat */}
            <MessageList typingIndicator={isTyping ? <TypingIndicator content="Karizma AI is writing..." /> : null}>
              {messages.map((msg, i) => (
                <Message key={i} model={{
                    message: msg.message, direction: msg.direction,
                    sender: msg.sender === "user" ? "You" : "Karizma AI"
                }} />
              ))}
            </MessageList>
            
            {/* L'Input fin kaykteb l'user */}
            <MessageInput placeholder="Ask to modify code or create files..." onSend={handleSend} />
            
          </ChatContainer>
        </MainContainer>
      </div>
      
    </div>
  )
}

export default App;