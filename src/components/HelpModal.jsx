import React from 'react';

export default function HelpModal({ isOpen, onClose }) {
    if (!isOpen) return null;

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content glass-panel animate-scale-in" onClick={e => e.stopPropagation()}>
                <div className="modal-header">
                    <h2>About SmartMemo</h2>
                    <button className="close-modal-btn" onClick={onClose}>&times;</button>
                </div>
                <div className="modal-body">
                    <p>
                        <strong>SmartMemo</strong> is an AI-powered note-taking application designed for focus and productivity.
                    </p>
                    <p>
                        Our mission is to help you capture ideas quickly and find them instantly using advanced semantic search.
                    </p>
                    <div className="contact-section">
                        <p>Have questions or feedback?</p>
                        <span className="contact-text">
                            zakariabouchelaghem20@gmail.com
                        </span>
                    </div>
                </div>
                <div className="modal-footer">
                    <button className="primary-btn" onClick={onClose}>Close</button>
                </div>
            </div>
        </div>
    );
}
