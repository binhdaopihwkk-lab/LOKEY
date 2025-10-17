import React, { useState, useEffect, useRef } from 'react';
import { User } from '../../types';
import { Mic, MicOff, Video, VideoOff, Phone, Camera } from 'lucide-react';
import { useLocalization } from '../../context/LocalizationContext';

interface VideoCallModalProps {
  userToCall: User;
  onClose: () => void;
}

type CallStatus = 'ringing' | 'active' | 'ended';

const VideoCallModal: React.FC<VideoCallModalProps> = ({ userToCall, onClose }) => {
    const { t } = useLocalization();
    const [callStatus, setCallStatus] = useState<CallStatus>('ringing');
    const [isMuted, setIsMuted] = useState(false);
    const [isCameraOff, setIsCameraOff] = useState(false);
    const localVideoRef = useRef<HTMLVideoElement>(null);
    const localStreamRef = useRef<MediaStream | null>(null);

    useEffect(() => {
        const startMedia = async () => {
            try {
                const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
                localStreamRef.current = stream;
                if (localVideoRef.current) {
                    localVideoRef.current.srcObject = stream;
                }
            } catch (error) {
                console.error("Error accessing media devices.", error);
                alert("Could not access camera and microphone. Please check permissions.");
                endCall();
            }
        };

        startMedia();

        // Simulate call connection
        const callTimer = setTimeout(() => {
            setCallStatus('active');
        }, 4000);

        return () => {
            clearTimeout(callTimer);
            if (localStreamRef.current) {
                localStreamRef.current.getTracks().forEach(track => track.stop());
            }
        };
    }, []);
    
    useEffect(() => {
        if (localStreamRef.current) {
            localStreamRef.current.getAudioTracks().forEach(track => track.enabled = !isMuted);
        }
    }, [isMuted]);

    useEffect(() => {
        if (localStreamRef.current) {
            localStreamRef.current.getVideoTracks().forEach(track => track.enabled = !isCameraOff);
        }
    }, [isCameraOff]);


    const endCall = () => {
        setCallStatus('ended');
        // Delay closing to show "Call Ended" message or animation
        setTimeout(() => {
            onClose();
        }, 1000);
    };

    const renderRingingState = () => (
        <div className="flex flex-col items-center justify-center h-full text-white">
            <img src={userToCall.avatar} alt={userToCall.fullName} className="w-32 h-32 rounded-full object-cover ring-4 ring-white/50 mb-6" />
            <h2 className="text-3xl font-bold">{userToCall.fullName}</h2>
            <p className="text-lg mt-2 animate-pulse">{t('call.ringing')}</p>
        </div>
    );
    
    const renderActiveState = () => (
        <div className="relative w-full h-full">
            {/* Remote Video (Placeholder) */}
            <div className="absolute inset-0 bg-gray-900 flex items-center justify-center">
                <img src={userToCall.avatar} alt={userToCall.fullName} className="w-full h-full object-cover opacity-50" />
                 <div className="absolute inset-0 bg-black/40"></div>
                <div className="absolute flex flex-col items-center">
                    <img src={userToCall.avatar} alt={userToCall.fullName} className="w-24 h-24 rounded-full object-cover ring-4 ring-white/30" />
                    <h3 className="text-white text-2xl font-semibold mt-4">{userToCall.fullName}</h3>
                </div>
            </div>

            {/* Local Video */}
            <video
                ref={localVideoRef}
                autoPlay
                playsInline
                muted
                className={`absolute bottom-6 right-6 w-32 h-48 md:w-40 md:h-56 bg-black rounded-lg object-cover border-2 border-white/50 transition-opacity ${isCameraOff ? 'opacity-0' : 'opacity-100'}`}
            />
             {isCameraOff && (
                <div className="absolute bottom-6 right-6 w-32 h-48 md:w-40 md:h-56 bg-slate-800 rounded-lg border-2 border-white/50 flex items-center justify-center">
                    <Camera size={40} className="text-slate-500"/>
                </div>
            )}
        </div>
    );

    return (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex flex-col">
            <div className="flex-1">
                {callStatus === 'ringing' && renderRingingState()}
                {callStatus === 'active' && renderActiveState()}
            </div>

            {/* Controls */}
            <div className="bg-black/30 p-6">
                <div className="max-w-md mx-auto flex justify-around items-center">
                    <button onClick={() => setIsMuted(!isMuted)} className="p-4 bg-white/20 rounded-full transition-colors hover:bg-white/30">
                        {isMuted ? <MicOff className="w-6 h-6 text-white" /> : <Mic className="w-6 h-6 text-white" />}
                    </button>
                     <button onClick={() => setIsCameraOff(!isCameraOff)} className="p-4 bg-white/20 rounded-full transition-colors hover:bg-white/30">
                        {isCameraOff ? <VideoOff className="w-6 h-6 text-white" /> : <Video className="w-6 h-6 text-white" />}
                    </button>
                    <button onClick={endCall} className="p-4 bg-red-600 rounded-full transition-colors hover:bg-red-700 transform scale-110">
                        <Phone className="w-6 h-6 text-white" />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default VideoCallModal;
