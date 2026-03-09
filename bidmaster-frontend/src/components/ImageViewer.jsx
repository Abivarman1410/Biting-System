import { useState } from 'react';

export default function ImageViewer({ src, onClose }) {
    const [zoom, setZoom] = useState(1);
    const [position, setPosition] = useState({ x: 0, y: 0 });
    const [isDragging, setIsDragging] = useState(false);
    const [startPos, setStartPos] = useState({ x: 0, y: 0 });

    const handleWheel = (e) => {
        e.preventDefault();
        const delta = e.deltaY > 0 ? -0.2 : 0.2;
        setZoom(prev => Math.min(Math.max(1, prev + delta), 4));
    };

    const handleMouseDown = (e) => {
        if (zoom > 1) {
            setIsDragging(true);
            setStartPos({ x: e.clientX - position.x, y: e.clientY - position.y });
        }
    };

    const handleMouseMove = (e) => {
        if (isDragging) {
            setPosition({
                x: e.clientX - startPos.x,
                y: e.clientY - startPos.y
            });
        }
    };

    const handleMouseUp = () => setIsDragging(false);

    return (
        <div
            className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-xl flex items-center justify-center p-4 md:p-10 overflow-hidden"
            onWheel={handleWheel}
        >
            <button
                onClick={onClose}
                className="absolute top-6 right-6 p-4 bg-white/10 hover:bg-white/20 text-white rounded-full transition-all border border-white/20 z-[110]"
            >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
            </button>

            <div className="absolute top-6 left-6 text-white/50 text-sm font-medium z-[110]">
                Use Mouse Wheel to Zoom • Drag to Pan
            </div>

            <div
                className="relative cursor-move select-none touch-none"
                style={{
                    transform: `translate(${position.x}px, ${position.y}px) scale(${zoom})`,
                    transition: isDragging ? 'none' : 'transform 0.3s ease-out'
                }}
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onMouseLeave={handleMouseUp}
            >
                <img
                    src={src}
                    alt="Zoom View"
                    className="max-h-[85vh] max-w-[90vw] object-contain rounded-lg shadow-2xl pointer-events-none"
                    draggable="false"
                />
            </div>

            {/* Zoom Controls */}
            <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex items-center gap-4 bg-white/10 backdrop-blur-md px-6 py-3 rounded-2xl border border-white/20 z-[110]">
                <button onClick={() => setZoom(prev => Math.max(1, prev - 0.5))} className="text-white hover:text-primary font-black text-xl">－</button>
                <span className="text-white font-bold w-12 text-center">{Math.round(zoom * 100)}%</span>
                <button onClick={() => setZoom(prev => Math.min(4, prev + 0.5))} className="text-white hover:text-primary font-black text-xl">＋</button>
                <div className="h-4 w-[1px] bg-white/20 mx-2"></div>
                <button
                    onClick={() => { setZoom(1); setPosition({ x: 0, y: 0 }); }}
                    className="text-white/60 hover:text-white text-xs font-bold uppercase tracking-widest"
                >
                    Reset
                </button>
            </div>
        </div>
    );
}
