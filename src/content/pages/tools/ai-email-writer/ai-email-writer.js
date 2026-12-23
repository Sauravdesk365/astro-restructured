// Inline scripts of ai-email-writer.html. At build time each block is put back into the page at its
// <script>/* @script N */</script> placeholder and runs inline, exactly as written here.
// The blocks are separate scripts: they are not run together as one file.

// @script 1

      const tabCompose = document.getElementById("tab-compose");
      const tabReply = document.getElementById("tab-reply");
      const replyArea = document.getElementById("replyArea");
 
      function setMode(mode) {
        const isReply = mode === "reply";
        tabCompose.classList.toggle("active-1809-ec", !isReply);
        tabReply.classList.toggle("active-1809-ec", isReply);
        tabCompose.setAttribute("aria-selected", String(!isReply));
        tabReply.setAttribute("aria-selected", String(isReply));
        replyArea.style.display = isReply ? "block" : "none";
 
        // Clear the reply text when switching to compose mode
        if (!isReply) {
          document.getElementById("emailToRespond").value = "";
        }
      }
      tabCompose.addEventListener("click", () => setMode("compose"));
      tabReply.addEventListener("click", () => setMode("reply"));
 
      const generateBtn = document.getElementById("generateBtn");
      const resultBody = document.getElementById("resultBody");
      const overlay = document.getElementById("errorOverlay");
      const errorText = document.getElementById("errorText");
      const loadingOverlay = document.getElementById("loadingOverlay");
 
      generateBtn.addEventListener("click", async () => {
        overlay.classList.remove("show-1809-ec");
        loadingOverlay.classList.remove("show-1809-ec");
 
        const tone = document.getElementById("toneSel").value;
        const len = document.getElementById("lengthSel").value;
        const prompt = document.getElementById("prompt").value.trim();
 
        if (!tone || !len) {
          return showError(
            "Please choose both Length and Tone, then try again."
          );
        }
        if (!prompt) {
          return showError(
            "Prompt cannot be empty. Add some details and retry."
          );
        }
 
        const isReply = tabReply.classList.contains("active-1809-ec");
        const replyTxt = document.getElementById("emailToRespond").value.trim();
 
        // Debug logging
        console.log("Mode:", isReply ? "Reply" : "Compose");
        console.log("Reply text:", replyTxt);
 
        // Show loading state
        generateBtn.disabled = true;
        generateBtn.textContent = "Generating...";
 
        // Show loading animation in the result area
        loadingOverlay.classList.add("show-1809-ec");
        loadingOverlay.setAttribute("aria-hidden", "false");
 
        try {
          const requestBody = {
            prompt: prompt,
            tone: tone,
            length: len,
            isReply: isReply,
            emailToRespond: replyTxt,
          };
 
          console.log("Sending request:", requestBody);
 
          const response = await fetch(
            "/tools/api/generate-email/",
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify(requestBody),
            }
          );
 
          const data = await response.json();
 
          if (!response.ok) {
            throw new Error(data.error || "Failed to generate email");
          }
 
          // Hide loading animation
          loadingOverlay.classList.remove("show-1809-ec");
          loadingOverlay.setAttribute("aria-hidden", "true");
 
          // Display the generated email
          const msg = document.createElement("div");
          msg.style.whiteSpace = "pre-wrap";
          msg.style.fontSize = "var(--fs)";
          msg.textContent = data.email;
 
          resultBody.innerHTML = "";
          resultBody.appendChild(msg);
          resultBody.appendChild(overlay);
          resultBody.appendChild(loadingOverlay);
        } catch (error) {
          console.error("Error generating email:", error);
 
          // Hide loading animation on error
          loadingOverlay.classList.remove("show-1809-ec");
          loadingOverlay.setAttribute("aria-hidden", "true");
 
          showError(
            error.message ||
              "Failed to generate email. Please check your connection and try again."
          );
        } finally {
          // Reset button state
          generateBtn.disabled = false;
          generateBtn.textContent = "Generate";
        }
      });
 
      function showError(message) {
        errorText.textContent =
          message ||
          "Something went wrong generating your email. Please retry.";
        overlay.classList.add("show-1809-ec");
        overlay.setAttribute("aria-hidden", "false");
      }
 
      document.getElementById("copyBtn").addEventListener("click", async () => {
        const text = resultBody.innerText.replace(/\s+$/, "");
        try {
          await navigator.clipboard.writeText(text);
          const btn = document.getElementById("copyBtn");
          const old = btn.innerHTML;
          btn.innerHTML = "✓ Copied";
          setTimeout(() => (btn.innerHTML = old), 1200);
        } catch (e) {
          showError("Copy failed. Please select and copy manually.");
        }
      });
 
      document.getElementById("retryBtn").addEventListener("click", () => {
        overlay.classList.remove("show-1809-ec");
        overlay.setAttribute("aria-hidden", "true");
        loadingOverlay.classList.remove("show-1809-ec");
        loadingOverlay.setAttribute("aria-hidden", "true");
      });
 
      setMode("compose");
    
