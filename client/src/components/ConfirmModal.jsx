import React from 'react';

function ConfirmModal({ show, message, onConfirm, onCancel }) {
    if (!show) {
        return null;
    }

    return (
        <div className="modal-overlay">
            <div className="modal-content">
                <p>{message}</p>
                <div className="modal-buttons">
                    <button onClick={onCancel} className="modal-cancel-btn">
                        아니오
                    </button>
                    <button onClick={onConfirm} className="modal-confirm-btn">
                        예
                    </button>
                </div>
            </div>
        </div>
    );
}

export default ConfirmModal;
