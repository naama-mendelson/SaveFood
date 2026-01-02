// Universal dialog close button functionality
// Adds X button to all dialogs and handles smooth closing
const closeIcon = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
  <line x1="18" y1="6" x2="6" y2="18"></line>
  <line x1="6" y1="6" x2="18" y2="18"></line>
</svg>`;
const closeDialog = (dialog) => {
    dialog.classList.add('closing');
    setTimeout(() => {
        dialog.close();
        dialog.classList.remove('closing');
    }, 250);
};
const addCloseButton = (dialog) => {
    // Skip auth dialog - it has its own close button
    if (dialog.id === 'customerLoginDialog' || dialog.classList.contains('auth-dialog'))
        return;
    // Skip admin modals - they have their own close buttons
    if (dialog.classList.contains('product-modal'))
        return;
    // Check if close button already exists
    if (dialog.querySelector('.dialog-close, .modal-close'))
        return;
    // Find the content container
    const content = dialog.querySelector('.modal-card, form, #productDetails');
    if (!content)
        return;
    // Create close button
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'dialog-close';
    btn.setAttribute('aria-label', 'סגור');
    btn.innerHTML = closeIcon;
    // Add click handler
    btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        closeDialog(dialog);
    });
    // Insert at the beginning of content
    content.insertBefore(btn, content.firstChild);
};
const initDialogClose = () => {
    // Find all dialogs
    const dialogs = document.querySelectorAll('dialog');
    dialogs.forEach(dialog => {
        // Add close button
        addCloseButton(dialog);
        // Close on backdrop click
        dialog.addEventListener('click', (e) => {
            if (e.target === dialog) {
                closeDialog(dialog);
            }
        });
        // Close on Escape key
        dialog.addEventListener('cancel', (e) => {
            e.preventDefault();
            closeDialog(dialog);
        });
    });
    // Watch for dynamically added dialogs
    const observer = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
            mutation.addedNodes.forEach((node) => {
                if (node instanceof HTMLDialogElement) {
                    addCloseButton(node);
                }
            });
        });
    });
    observer.observe(document.body, {
        childList: true,
        subtree: true
    });
};
// Initialize on DOM ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initDialogClose);
}
else {
    initDialogClose();
}
// Re-initialize when dialogs are shown
document.addEventListener('click', (e) => {
    const target = e.target;
    // Small delay to let dialog open first
    setTimeout(() => {
        const openDialogs = document.querySelectorAll('dialog[open]');
        openDialogs.forEach(addCloseButton);
    }, 50);
});
export { closeDialog, addCloseButton };
