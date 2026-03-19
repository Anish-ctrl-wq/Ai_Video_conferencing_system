import React, { useState } from "react";
import { useParams } from "react-router-dom";
import VideoGrid from "./VideoGrid";
import MeetingToolbar from "./MeetingToolbar";
import MeetingSidebarChat from "./MeetingSidebarChat";

const MeetingStage = ({
  username,
  participants = [],
  messages = [],
  onSendMessage,
  onToggleChat,
  onEndCall,
  video,
  audio,
  screen,
  screenAvailable,
  newMessages,
  onToggleVideo,
  onToggleAudio,
  onToggleScreen,
}) => {
  const [chatOpen, setChatOpen] = useState(false);

  // Extract the meeting code directly from the URL (/meet/:meetingId)
  const { meetingId } = useParams();

  const handleToggleChat = () => {
    setChatOpen((prev) => !prev);
    if (onToggleChat) onToggleChat();
  };

  return (
    <div className="fixed inset-0 flex flex-col bg-[#202124] text-white overflow-hidden font-sans">

      {/* Main Content: Video Grid + optional Chat Sidebar */}
      <div className="flex flex-1 overflow-hidden">
        <main 
          className="flex flex-col overflow-hidden items-center justify-center transition-all duration-300"
          style={{ width: chatOpen ? "calc(100% - 320px)" : "100%" }}
        >
          <VideoGrid participants={participants} />
        </main>

        {/* Chat Sidebar */}
        {chatOpen && (
          <aside className="fixed right-0 top-0 h-[100vh] w-[320px] bg-[#111827] border-l border-[#1f2937] z-50 flex flex-col">
            <MeetingSidebarChat
              currentUserName={username}
              messages={messages}
              onSendMessage={onSendMessage}
              onClose={handleToggleChat}
            />
          </aside>
        )}
      </div>

      {/* Bottom Toolbar */}
      <footer className="h-20 bg-[#202124] flex items-center justify-between px-6 z-40 border-t border-white/5">
        <MeetingToolbar
          video={video}
          audio={audio}
          screen={screen}
          screenAvailable={screenAvailable}
          newMessages={newMessages}
          participantCount={participants.length}
          meetingCode={meetingId || ""}
          onToggleVideo={onToggleVideo}
          onToggleAudio={onToggleAudio}
          onToggleScreen={onToggleScreen}
          onToggleChat={handleToggleChat}
          onEndCall={onEndCall}
        />
      </footer>

    </div>
  );
};

export default MeetingStage;