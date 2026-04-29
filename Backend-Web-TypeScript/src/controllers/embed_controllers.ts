import type { Request, Response } from "express";
import axios, { HttpStatusCode } from "axios";
import Chatbot from "../database/schemas/chatbot_schema.js";
import { API_ENDPOINTS } from "../utils/api_endpoints.js";

// TODO: Maybe modularize it
const AI_BACKEND_URL = process.env.AI_BACKEND_URL;
if (!AI_BACKEND_URL) {
  throw new Error("AI_BACKEND_URL is not defined in environment variables");
}

/** This function uses the chatbot attached to Request from `check_origin_access_middleware` to create and
 * return a javascript function to embed chat widget HTML code to the requesting origin website.
 */
export const handle_get_chatbot_embed_script = async (
  req: Request,
  res: Response,
) => {
  try {
    // chatbot is guaranteed to exist and be active. check_origin_access_middleware handles both, the
    // origin checking and active flag.
    const chatbot = req.chatbot!;

    // Get the embed code using chatbot id and name.
    const widgetCode = generate_widget_code(
      chatbot._id.toString(),
      chatbot.name as string,
    );

    // Set the Content-Type header for the browser to understand how to interpret this response.
    res.setHeader("Content-Type", "application/javascript");
    res.setHeader(
      "Cache-Control",
      "public, max-age=3600, stale-while-revalidate=86400",
    );
    return res.status(HttpStatusCode.Ok).send(widgetCode);
  } catch (error) {
    console.error("[GET EMBED ERROR]", error);

    return res
      .status(HttpStatusCode.InternalServerError)
      .send("Error loading chatbot widget");
  }
};

export const handle_chat_from_embed_widget = async (
  req: Request,
  res: Response,
) => {
  try {
    const { chatbotId } = req.params;
    const { message, conversation_history } = req.body;

    if (!message || message.trim() === "") {
      return res
        .status(HttpStatusCode.BadRequest)
        .json({ error: "Message is required" });
    }

    const chatbot = await Chatbot.findById(chatbotId);
    if (!chatbot) {
      return res
        .status(HttpStatusCode.NotFound)
        .json({ error: "Chatbot not found" });
    }

    // Check if the chatbot is active before responding
    if (!chatbot.isActive) {
      return res
        .status(HttpStatusCode.Forbidden)
        .json({ error: "This chatbot is currently inactive." });
    }
    console.log(chatbot.ragConfig);
    const fastApiPayload = {
      message: message.trim(),
      api_key: "", //TODO: Implement storing secure api key and fetching if required
      llm_config: {
        model: chatbot.llmConfig.model,
        system_prompt: chatbot.llmConfig.systemPrompt,
        temperature: chatbot.llmConfig.temperature,
        provider: chatbot.llmConfig.provider,
      },
      rag_config: {
        vector_collection_name: chatbot.ragConfig.vectorCollectionName,
        embedding_model: chatbot.ragConfig.embeddingModel,
        retrieval_count: chatbot.ragConfig.retrievalCount,
      },
      conversation_history: conversation_history || [],
    };

    console.log(`[CHAT] Proxying request to FastAPI for chatbot ${chatbotId}`);

    const aiResponse = await axios.post(
      API_ENDPOINTS.send_rag_chat_request(chatbot._id.toString()),
      fastApiPayload,
      { timeout: 120_000 },
    );

    return res.status(HttpStatusCode.Ok).json({
      response: aiResponse.data.response,
      sources: aiResponse.data.sources,
      chatbotId: aiResponse.data.chatbot_id,
    });
  } catch (error: unknown) {
    console.error("[EMBED CHAT ERROR]", error);

    if (axios.isAxiosError(error)) {
      if (error.code === "ECONNREFUSED") {
        return res.status(HttpStatusCode.ServiceUnavailable).json({
          error:
            "Chatbot service is currently unavailable. Please try again later.",
        });
      }

      if (error.code === "ECONNABORTED" || error.code === "ETIMEDOUT") {
        return res.status(HttpStatusCode.GatewayTimeout).json({
          error: "The AI backend took too long to respond. Please try again.",
        });
      }

      const status = error.response?.status || HttpStatusCode.BadGateway;
      return res.status(status).json({
        error: "AI backend error",
        details: error.response?.data?.detail || error.message,
      });
    }

    return res
      .status(HttpStatusCode.InternalServerError)
      .json({ error: "An error occurred while processing your request" });
  }
};

/**This function takes chatbot ID and chatbot name to create a javascript function that embeds the HTML code.
 * The chabot ID is used to handle chat requests from the embedded widget.
 */
function generate_widget_code(chatbotId: string, chatbotName: string): string {
  // TODO: During production, make sure this works well.
  const BACKEND_URL = process.env.NODE_SERVER_URL;
  if (!BACKEND_URL) {
    throw new Error(
      "NODE_SERVER_URL is not defined in the environment variables.",
    );
  }
  const CHAT_ENDPOINT = `${BACKEND_URL}/api/embed/chat/${chatbotId}`;

  return `
(function () {
  'use strict';
  const CHATBOT_ID   = '${chatbotId}';
  const CHATBOT_NAME = '${chatbotName.replace(/'/g, "\\'")}';
  const CHAT_URL     = '${CHAT_ENDPOINT}';

  const styles = document.createElement('style');
  styles.textContent = \`
    .ctv-button {
      position: fixed; bottom: 20px; right: 20px;
      width: 60px; height: 60px; border-radius: 50%;
      background: linear-gradient(135deg, #667eea, #764ba2);
      border: none; cursor: pointer;
      box-shadow: 0 4px 12px rgba(0,0,0,.15);
      display: flex; align-items: center; justify-content: center;
      z-index: 999999; transition: transform .3s, box-shadow .3s;
    }
    .ctv-button:hover { transform: scale(1.1); box-shadow: 0 6px 16px rgba(0,0,0,.2); }
    .ctv-button svg   { width: 30px; height: 30px; fill: white; }
    .ctv-box {
      position: fixed; bottom: 90px; right: 20px;
      width: 350px; height: 500px; border-radius: 12px;
      box-shadow: 0 8px 32px rgba(0,0,0,.2);
      z-index: 999998; overflow: hidden; background: white;
      display: flex; flex-direction: column;
      transition: opacity .3s, transform .3s;
    }
    .ctv-box.hidden { opacity: 0; transform: translateY(20px); pointer-events: none; }
    .ctv-messages { flex: 1; overflow-y: auto; padding: 12px; display: flex; flex-direction: column; gap: 8px; }
    .ctv-msg { max-width: 80%; padding: 8px 12px; border-radius: 12px; font-size: 14px; line-height: 1.4; }
    .ctv-msg.user { align-self: flex-end; background: #667eea; color: white; }
    .ctv-msg.bot  { align-self: flex-start; background: #f1f1f1; color: #333; }
    .ctv-input-row { display: flex; padding: 8px; gap: 8px; border-top: 1px solid #eee; }
    .ctv-input { flex: 1; padding: 8px; border: 1px solid #ddd; border-radius: 8px; font-size: 14px; outline: none; }
    .ctv-send { padding: 8px 14px; background: #667eea; color: white; border: none; border-radius: 8px; cursor: pointer; font-size: 14px; }
    .ctv-send:disabled { opacity: 0.6; cursor: not-allowed; }
    @media (max-width: 768px) {
      .ctv-box { width: calc(100vw - 40px); height: calc(100vh - 120px); left: 20px; }
    }
  \`;
  document.head.appendChild(styles);

  // Build UI
  const btn      = document.createElement('button');
  btn.className  = 'ctv-button';
  btn.setAttribute('aria-label', 'Open ' + CHATBOT_NAME);
  btn.innerHTML  = '<svg viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12c0 1.54.36 3 .97 4.29L2 22l5.71-.97C9 21.64 10.46 22 12 22c5.52 0 10-4.48 10-10S17.52 2 12 2z"/><circle cx="9" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="15" cy="12" r="1"/></svg>';

  const box      = document.createElement('div');    box.className      = 'ctv-box hidden';
  const messages = document.createElement('div');    messages.className = 'ctv-messages';
  const inputRow = document.createElement('div');    inputRow.className = 'ctv-input-row';
  const input    = document.createElement('input');  input.className    = 'ctv-input'; input.placeholder = 'Ask something...';
  const sendBtn  = document.createElement('button'); sendBtn.className  = 'ctv-send';  sendBtn.textContent = 'Send';

  inputRow.append(input, sendBtn);
  box.append(messages, inputRow);

  const addMsg = (text, role) => {
    const m = document.createElement('div');
    m.className  = 'ctv-msg ' + role;
    m.textContent = text;
    messages.appendChild(m);
    messages.scrollTop = messages.scrollHeight;
  };

  const setLoading = (loading) => {
    sendBtn.disabled  = loading;
    input.disabled    = loading;
    sendBtn.textContent = loading ? '...' : 'Send';
  };

  const send = async () => {
    const msg = input.value.trim();
    if (!msg) return;
    input.value = '';
    addMsg(msg, 'user');
    setLoading(true);
    try {
      const res  = await fetch(CHAT_URL, {
        method:      'POST',
        headers:     { 'Content-Type': 'application/json' },
        credentials: 'omit', // embed CORS has credentials: false
        body:        JSON.stringify({ message: msg }),
      });
      const data = await res.json();
      addMsg(data.response || 'No response', 'bot');
    } catch(error) {
      console.log(error)
      addMsg('Error connecting to chatbot. Please try again.', 'bot');
    } finally {
      setLoading(false);
    }
  };

  sendBtn.addEventListener('click', send);
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey) send(); });

  let open = false;
  btn.addEventListener('click', () => {
    open = !open;
    box.classList.toggle('hidden', !open);
    if (open) input.focus();
  });

  document.body.append(btn, box);
})();
`;
}
