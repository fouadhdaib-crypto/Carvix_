export function confirmAction(message, action = "Confirm") {
  return new Promise((resolve) => {
    const dialog = document.createElement("dialog");
    dialog.className = "cv-question";
    const title = document.createElement("h2");
    title.textContent = message;
    const cancel = document.createElement("button");
    cancel.textContent = "Go back";
    const yes = document.createElement("button");
    yes.textContent = action;
    cancel.onclick = () => dialog.close();
    yes.onclick = () => dialog.close("yes");
    dialog.onclose = () => {
      dialog.remove();
      resolve(dialog.returnValue === "yes");
    };
    dialog.append(title, cancel, yes);
    document.body.append(dialog);
    dialog.showModal();
  });
}
export function notify(message) {
  window.dispatchEvent(
    new CustomEvent("workspace-notice", { detail: message }),
  );
}
