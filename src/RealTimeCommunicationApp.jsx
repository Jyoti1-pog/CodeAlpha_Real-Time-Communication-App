import React, { useState, useRef, useEffect } from 'react';
import { Video, VideoOff, Mic, MicOff, Monitor, Users, MessageCircle, FileUp, Pen, Settings, Phone, PhoneOff, Maximize2, Minimize2 } from 'lucide-react';

const RealTimeCommunicationApp = () => {
  const [isVideoOn, setIsVideoOn] = useState(true);
  const [isAudioOn, setIsAudioOn] = useState(true);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [isCallActive, setIsCallActive] = useState(false);
  const [activeTab, setActiveTab] = useState('video');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [participants, setParticipants] = useState([
    { id: 1, name: 'You', video: true, audio: true },
    { id: 2, name: 'Alice Chen', video: true, audio: true },
    { id: 3, name: 'Bob Kumar', video: false, audio: true },
  ]);
  const [messages, setMessages] = useState([
    { id: 1, user: 'Alice Chen', text: 'Hey everyone! Ready to start?', time: '10:30' },
    { id: 2, user: 'Bob Kumar', text: 'Yes, let\'s begin the presentation', time: '10:31' },
  ]);
  const [newMessage, setNewMessage] = useState('');
  const [whiteboardMode, setWhiteboardMode] = useState('pen');
  const [isDrawing, setIsDrawing] = useState(false);
  const [files, setFiles] = useState([
    { id: 1, name: 'Project_Proposal.pdf', size: '2.4 MB', uploaded: 'Alice Chen' },
    { id: 2, name: 'wireframes.png', size: '856 KB', uploaded: 'You' },
  ]);
  
  const canvasRef = useRef(null);
  const fileInputRef = useRef(null);
  const [lastPos, setLastPos] = useState({ x: 0, y: 0 });

  const startCall = () => {
    setIsCallActive(true);
    setParticipants(prev => prev.map(p => ({ ...p, connected: true })));
  };

  const endCall = () => {
    setIsCallActive(false);
    setIsVideoOn(false);
    setIsAudioOn(false);
    setIsScreenSharing(false);
  };

  const toggleScreenShare = () => {
    setIsScreenSharing(!isScreenSharing);
  };

  const sendMessage = () => {
    if (newMessage.trim()) {
      const newMsg = {
        id: messages.length + 1,
        user: 'You',
        text: newMessage,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages([...messages, newMsg]);
      setNewMessage('');
    }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const newFile = {
        id: files.length + 1,
        name: file.name,
        size: `${(file.size / 1024 / 1024).toFixed(1)} MB`,
        uploaded: 'You'
      };
      setFiles([...files, newFile]);
    }
  };

  // Whiteboard functionality
  const startDrawing = (e) => {
    if (activeTab !== 'whiteboard') return;
    setIsDrawing(true);
    const rect = canvasRef.current?.getBoundingClientRect();
    if (rect) {
      setLastPos({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      });
    }
  };

  const draw = (e) => {
    if (!isDrawing || activeTab !== 'whiteboard') return;
    
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    const rect = canvas?.getBoundingClientRect();
    
    if (ctx && rect) {
      const currentPos = {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      };
      
      ctx.beginPath();
      ctx.moveTo(lastPos.x, lastPos.y);
      ctx.lineTo(currentPos.x, currentPos.y);
      ctx.strokeStyle = whiteboardMode === 'pen' ? '#3b82f6' : '#ef4444';
      ctx.lineWidth = whiteboardMode === 'pen' ? 2 : 8;
      ctx.lineCap = 'round';
      ctx.stroke();
      
      setLastPos(currentPos);
    }
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const clearWhiteboard = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  };

  const ParticipantVideo = ({ participant, isMain = false }) => (
    <div className={`relative rounded-lg overflow-hidden ${isMain ? 'w-full h-full' : 'w-32 h-24'} bg-gradient-to-br from-gray-800 to-gray-900`}>
      {participant.video ? (
        <div className="w-full h-full bg-gradient-to-br from-blue-600 to-purple-700 flex items-center justify-center">
          <div className="text-white font-semibold text-lg">{participant.name.charAt(0)}</div>
        </div>
      ) : (
        <div className="w-full h-full bg-gray-700 flex items-center justify-center">
          <VideoOff className="w-6 h-6 text-gray-400" />
        </div>
      )}
      <div className="absolute bottom-2 left-2 flex space-x-1">
        <div className={`p-1 rounded ${participant.audio ? 'bg-green-600' : 'bg-red-600'}`}>
          {participant.audio ? <Mic className="w-3 h-3 text-white" /> : <MicOff className="w-3 h-3 text-white" />}
        </div>
      </div>
      <div className="absolute bottom-2 right-2 text-white text-xs bg-black bg-opacity-50 px-1 rounded">
        {participant.name}
      </div>
    </div>
  );

  return (
    <div className="h-screen bg-gray-900 text-white flex flex-col">
      {/* Header */}
      <div className="bg-gray-800 p-4 flex items-center justify-between border-b border-gray-700">
        <div className="flex items-center space-x-4">
          <h1 className="text-xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
            CollabSpace
          </h1>
          <div className="flex items-center space-x-2 text-sm text-gray-400">
            <Users className="w-4 h-4" />
            <span>{participants.length} participants</span>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="p-2 hover:bg-gray-700 rounded-lg transition-colors"
          >
            {isFullscreen ? <Minimize2 className="w-5 h-5" /> : <Maximize2 className="w-5 h-5" />}
          </button>
          <button className="p-2 hover:bg-gray-700 rounded-lg transition-colors">
            <Settings className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="flex-1 flex">
        {/* Main Content */}
        <div className="flex-1 flex flex-col">
          {/* Tab Navigation */}
          <div className="bg-gray-800 px-4 py-2 border-b border-gray-700">
            <div className="flex space-x-6">
              {[
                { id: 'video', label: 'Video Call', icon: Video },
                { id: 'whiteboard', label: 'Whiteboard', icon: Pen },
                { id: 'files', label: 'Files', icon: FileUp }
              ].map(tab => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center space-x-2 px-3 py-2 rounded-lg transition-colors ${
                      activeTab === tab.id 
                        ? 'bg-blue-600 text-white' 
                        : 'text-gray-400 hover:text-white hover:bg-gray-700'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Main Content Area */}
          <div className="flex-1 p-4">
            {activeTab === 'video' && (
              <div className="h-full flex flex-col">
                {/* Main Video Area */}
                <div className="flex-1 relative rounded-lg overflow-hidden mb-4">
                  {isScreenSharing ? (
                    <div className="w-full h-full bg-gray-700 flex items-center justify-center rounded-lg">
                      <div className="text-center">
                        <Monitor className="w-16 h-16 text-blue-400 mx-auto mb-4" />
                        <p className="text-lg">Screen sharing active</p>
                        <p className="text-gray-400">Showing Alice's screen</p>
                      </div>
                    </div>
                  ) : (
                    <ParticipantVideo participant={participants[0]} isMain={true} />
                  )}
                </div>

                {/* Participant Grid */}
                <div className="flex space-x-4 mb-4">
                  {participants.slice(1).map(participant => (
                    <ParticipantVideo key={participant.id} participant={participant} />
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'whiteboard' && (
              <div className="h-full flex flex-col">
                {/* Whiteboard Tools */}
                <div className="flex items-center space-x-4 mb-4 p-3 bg-gray-800 rounded-lg">
                  <button
                    onClick={() => setWhiteboardMode('pen')}
                    className={`p-2 rounded ${whiteboardMode === 'pen' ? 'bg-blue-600' : 'bg-gray-700'}`}
                  >
                    <Pen className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setWhiteboardMode('eraser')}
                    className={`p-2 rounded ${whiteboardMode === 'eraser' ? 'bg-red-600' : 'bg-gray-700'}`}
                  >
                    ⌫
                  </button>
                  <button
                    onClick={clearWhiteboard}
                    className="px-3 py-2 bg-gray-700 hover:bg-gray-600 rounded text-sm"
                  >
                    Clear All
                  </button>
                </div>

                {/* Canvas */}
                <div className="flex-1 bg-white rounded-lg">
                  <canvas
                    ref={canvasRef}
                    width={800}
                    height={600}
                    className="w-full h-full cursor-crosshair"
                    onMouseDown={startDrawing}
                    onMouseMove={draw}
                    onMouseUp={stopDrawing}
                    onMouseLeave={stopDrawing}
                  />
                </div>
              </div>
            )}

            {activeTab === 'files' && (
              <div className="h-full">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-semibold">Shared Files</h3>
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg flex items-center space-x-2"
                  >
                    <FileUp className="w-4 h-4" />
                    <span>Upload File</span>
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </div>

                <div className="space-y-3">
                  {files.map(file => (
                    <div key={file.id} className="bg-gray-800 p-4 rounded-lg flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <FileUp className="w-5 h-5 text-blue-400" />
                        <div>
                          <p className="font-medium">{file.name}</p>
                          <p className="text-sm text-gray-400">
                            {file.size} • Uploaded by {file.uploaded}
                          </p>
                        </div>
                      </div>
                      <button className="bg-blue-600 hover:bg-blue-700 px-3 py-1 rounded text-sm">
                        Download
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Control Bar */}
          <div className="bg-gray-800 p-4 border-t border-gray-700">
            <div className="flex items-center justify-center space-x-4">
              <button
                onClick={() => setIsVideoOn(!isVideoOn)}
                className={`p-3 rounded-full ${isVideoOn ? 'bg-gray-700' : 'bg-red-600'}`}
              >
                {isVideoOn ? <Video className="w-5 h-5" /> : <VideoOff className="w-5 h-5" />}
              </button>
              
              <button
                onClick={() => setIsAudioOn(!isAudioOn)}
                className={`p-3 rounded-full ${isAudioOn ? 'bg-gray-700' : 'bg-red-600'}`}
              >
                {isAudioOn ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
              </button>
              
              <button
                onClick={toggleScreenShare}
                className={`p-3 rounded-full ${isScreenSharing ? 'bg-blue-600' : 'bg-gray-700'}`}
              >
                <Monitor className="w-5 h-5" />
              </button>
              
              {!isCallActive ? (
                <button
                  onClick={startCall}
                  className="p-3 rounded-full bg-green-600 hover:bg-green-700"
                >
                  <Phone className="w-5 h-5" />
                </button>
              ) : (
                <button
                  onClick={endCall}
                  className="p-3 rounded-full bg-red-600 hover:bg-red-700"
                >
                  <PhoneOff className="w-5 h-5" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Chat Sidebar */}
        <div className="w-80 bg-gray-800 border-l border-gray-700 flex flex-col">
          {/* Chat Header */}
          <div className="p-4 border-b border-gray-700">
            <div className="flex items-center space-x-2">
              <MessageCircle className="w-5 h-5" />
              <h3 className="font-semibold">Chat</h3>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {messages.map(message => (
              <div key={message.id} className="bg-gray-700 p-3 rounded-lg">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-medium text-sm text-blue-400">{message.user}</span>
                  <span className="text-xs text-gray-400">{message.time}</span>
                </div>
                <p className="text-sm">{message.text}</p>
              </div>
            ))}
          </div>

          {/* Message Input */}
          <div className="p-4 border-t border-gray-700">
            <div className="flex space-x-2">
              <input
                type="text"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                placeholder="Type a message..."
                className="flex-1 bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                onClick={sendMessage}
                className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg text-sm"
              >
                Send
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RealTimeCommunicationApp;

