import { useRef, useLayoutEffect, type MouseEvent, type KeyboardEvent, type SyntheticEvent, useId } from "react"

interface DialogProps {
    onClose: () => void,
    title: string,
    children: React.ReactNode,
}

function Dialog({ onClose, title, children }: DialogProps) {
    const dialogRef = useRef<HTMLDialogElement | null>(null);
    const modalId = useId();

    useLayoutEffect(() => {
      const dialog = dialogRef?.current;
      dialog?.showModal();
      return () => dialog?.close();
    }, []);

    // handleKeyDown handles repeated escape presses
    function handleKeyDown(e: KeyboardEvent) {
        if (e.key === "Escape") {
            handleCancel(e);
        }
    }

    function handleCancel(e: SyntheticEvent) {
        e.preventDefault();
        onClose();
    }

    function handleClick(e: MouseEvent) {
        if (e.target === e.currentTarget) {
            onClose();
        }
    }


    return (
    <dialog 
        className="m-auto"
        ref={dialogRef} 
        onKeyDown={handleKeyDown} 
        onCancel={handleCancel} 
        onClick={handleClick} 
        aria-labelledby={modalId}>
        <div>
            <button type="button" onClick={onClose}>Close</button>
            <h2 id={modalId}>{title}</h2>
            { children }
        </div>
    </dialog>)
}

export default Dialog;