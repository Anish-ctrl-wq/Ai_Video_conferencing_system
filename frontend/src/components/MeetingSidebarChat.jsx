import React, { useState } from "react";

/**
 * MeetingSidebarChat: Recreates the sidebar structure.
 * Standard list view with input at the bottom.
 */
const MeetingSidebarChat = ({ currentUserName, messages = [], onSendMessage, onClose }) => {
  const [text, setText] = useState("");

  const handleSend = () => {
    if (!text.trim()) return;
    if (onSendMessage) onSendMessage(text);
    setText("");
  };

  return (
    <div className="flex flex-col h-full w-full bg-[#111827] text-white">
      {/* Header section (fixed height, border bottom) */}
      <div className="h-[60px] px-4 border-b border-[#1f2937] flex items-center justify-between shrink-0">
        <h2 className="text-base font-medium">In-call messages</h2>
        <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors text-gray-300">
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" x2="6" y1="6" y2="18"/><line x1="6" x2="18" y1="6" y2="18"/></svg>
        </button>
      </div>

      <div className="p-3 bg-white/5 text-xs text-gray-400 border-b border-[#1f2937] shrink-0">
         Messages can only be seen by people in the call and are deleted when the call ends.
      </div>

      {/* Messages area (flex: 1, overflow-y: auto) */}
      <div className="flex-1 overflow-y-auto p-4 space-y-2">
        {messages.map((msg, index) => {
          const isOwnMessage = msg.sender === currentUserName;
          
          return (
            <div key={index} className={`flex ${isOwnMessage ? 'justify-end' : 'justify-start'} mb-2`}>
              <div className="flex flex-col max-w-[70%]">
                {!isOwnMessage && (
                  <div className="text-xs font-bold text-gray-400 mb-1 ml-1 text-left">{msg.sender}</div>
                )}
                <div 
                  className={`px-3 py-2 rounded-lg text-sm break-words ${
                    isOwnMessage 
                      ? 'bg-blue-600 text-white text-right' 
                      : 'bg-gray-700 text-white text-left'
                  }`}
                >
                  {msg.data}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Input area (fixed padding, border top) */}
      <div className="p-[10px] border-t border-[#1f2937] bg-[#111827] shrink-0">
        <div className="flex bg-[#1f2937] rounded-md px-3 py-2 text-sm focus-within:ring-1 focus-within:ring-white border border-transparent">
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Send a message to everyone"
            className="flex-1 bg-transparent outline-none py-1 text-white placeholder-gray-500"
          />
          <button onClick={handleSend} className="text-[#60a5fa] hover:text-[#93c5fd] p-1 ml-2">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="22" x2="11" y1="2" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
          </button>
        </div>
      </div>
    </div>
  );
};

export default MeetingSidebarChat;