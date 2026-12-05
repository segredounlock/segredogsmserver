import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const GATEWAY = Deno.env.get("AI_GATEWAY_URL") || "https://ai.gateway.lovable.dev/v1/chat/completions";
const AI_MODEL = Deno.env.get("AI_MODEL") || "google/gemini-3-flash-preview";

// Tools the AI can call
const adminTools = [
  {
    type: "function",
    function: {
      name: "query_balance",
      description: "Query account balance for a user or the current user",
      parameters: {
        type: "object",
        properties: { user_id: { type: "string", description: "User UUID (optional, defaults to current user)" } },
      },
    },
  },
  {
    type: "function",
    function: {
      name: "query_orders",
      description: "Query orders. Admin sees all, client sees own. Supports filters like status, date range, count.",
      parameters: {
        type: "object",
        properties: {
          status: { type: "string", description: "Filter by status: pending, completed, cancelled, rejected" },
          count_only: { type: "boolean", description: "Return only the count" },
          today_only: { type: "boolean", description: "Only today's orders" },
          limit: { type: "number", description: "Max results (default 10)" },
        },
      },
    },
  },
  {
    type: "function",
    function: {
      name: "query_services",
      description: "List services. Can filter by active status, type, or search by name.",
      parameters: {
        type: "object",
        properties: {
          active_only: { type: "boolean" },
          service_type: { type: "string", description: "imei or file" },
          search: { type: "string", description: "Search by name" },
          count_only: { type: "boolean" },
        },
      },
    },
  },
  {
    type: "function",
    function: {
      name: "toggle_service",
      description: "Activate or deactivate a service by name or ID. ADMIN ONLY.",
      parameters: {
        type: "object",
        properties: {
          service_name: { type: "string" },
          service_id: { type: "string" },
          active: { type: "boolean", description: "true to activate, false to deactivate" },
        },
        required: ["active"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "create_task",
      description: "Create a task/reminder for the user",
      parameters: {
        type: "object",
        properties: {
          title: { type: "string" },
          description: { type: "string" },
          priority: { type: "string", enum: ["low", "medium", "high"] },
          due_date: { type: "string", description: "ISO date string" },
        },
        required: ["title"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "query_tasks",
      description: "List tasks for the current user, optionally filtered by status",
      parameters: {
        type: "object",
        properties: {
          status: { type: "string", enum: ["pending", "done", "cancelled"] },
        },
      },
    },
  },
  {
    type: "function",
    function: {
      name: "update_task",
      description: "Update a task status (mark as done, cancel, etc.)",
      parameters: {
        type: "object",
        properties: {
          task_id: { type: "string" },
          status: { type: "string", enum: ["pending", "done", "cancelled"] },
          title: { type: "string" },
        },
        required: ["task_id"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "query_customers",
      description: "Query customer profiles. ADMIN ONLY.",
      parameters: {
        type: "object",
        properties: {
          count_only: { type: "boolean" },
          search: { type: "string" },
        },
      },
    },
  },
  {
    type: "function",
    function: {
      name: "navigate_to_page",
      description: "Navigate the user to a specific page in the app. Use this when the user asks to go somewhere, check something, or you want to guide them to a page.",
      parameters: {
        type: "object",
        properties: {
          page: {
            type: "string",
            enum: ["services", "orders", "balance", "transactions", "support", "profile", "place-order", "admin"],
            description: "The page to navigate to",
          },
          message: { type: "string", description: "Optional message to show the user about why you're navigating" },
        },
        required: ["page"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "scroll_page",
      description: "Scroll the current page. Can scroll to top, bottom, up, down, or to a specific section by ID or data-section attribute. Can also navigate to a page first, then scroll to a section.",
      parameters: {
        type: "object",
        properties: {
          direction: {
            type: "string",
            enum: ["top", "bottom", "up", "down"],
            description: "Scroll direction. Use 'top' for beginning, 'bottom' for end, 'up'/'down' for incremental scroll.",
          },
          section: {
            type: "string",
            description: "Section ID or data-section value to scroll to (e.g. 'services', 'benefits', 'banners', 'hero', 'footer', 'orders-list', 'balance-info').",
          },
          page: {
            type: "string",
            enum: ["services", "orders", "balance", "transactions", "support", "profile", "place-order", "admin"],
            description: "Optional: navigate to this page first, then scroll to section.",
          },
          message: { type: "string", description: "Optional message about the scroll action" },
        },
      },
    },
  },
];

// Client tools (subset)
const clientToolNames = new Set(["query_balance", "query_orders", "query_tasks", "create_task", "update_task", "query_services", "navigate_to_page", "scroll_page"]);

async function executeTool(
  toolName: string,
  args: Record<string, unknown>,
  userId: string,
  isAdmin: boolean,
  supabaseAdmin: ReturnType<typeof createClient>
): Promise<string> {
  try {
    switch (toolName) {
      case "query_balance": {
        const targetId = isAdmin && args.user_id ? String(args.user_id) : userId;
        const { data, error } = await supabaseAdmin
          .from("user_balances")
          .select("balance, currency")
          .eq("user_id", targetId)
          .maybeSingle();
        if (error) return JSON.stringify({ error: error.message });
        return JSON.stringify(data || { balance: 0, currency: "USD" });
      }

      case "query_orders": {
        let query = supabaseAdmin.from("orders").select(args.count_only ? "id" : "*", { count: args.count_only ? "exact" : undefined });
        if (!isAdmin) query = query.eq("user_id", userId);
        if (args.status) query = query.eq("status", args.status);
        if (args.today_only) {
          // Use Brazil timezone for "today"
          const brazilDate = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Sao_Paulo' });
          query = query.gte("created_at", brazilDate);
        }
        query = query.order("created_at", { ascending: false }).limit(Number(args.limit) || 10);
        const { data, error, count } = await query;
        if (error) return JSON.stringify({ error: error.message });
        if (args.count_only) return JSON.stringify({ count });
        return JSON.stringify(data);
      }

      case "query_services": {
        let query = supabaseAdmin.from("services").select(args.count_only ? "id" : "id, name, service_type, sell_price, is_active, group_name", { count: args.count_only ? "exact" : undefined });
        if (args.active_only) query = query.eq("is_active", true);
        if (args.service_type) query = query.eq("service_type", args.service_type);
        if (args.search) query = query.ilike("name", `%${args.search}%`);
        query = query.limit(20);
        const { data, error, count } = await query;
        if (error) return JSON.stringify({ error: error.message });
        if (args.count_only) return JSON.stringify({ count });
        return JSON.stringify(data);
      }

      case "toggle_service": {
        if (!isAdmin) return JSON.stringify({ error: "Apenas administradores podem alterar serviços" });
        let query = supabaseAdmin.from("services").update({ is_active: Boolean(args.active) });
        if (args.service_id) query = query.eq("id", args.service_id);
        else if (args.service_name) query = query.ilike("name", `%${args.service_name}%`);
        else return JSON.stringify({ error: "Precisa de service_name ou service_id" });
        const { data, error } = await query.select("id, name, is_active");
        if (error) return JSON.stringify({ error: error.message });
        // Audit trail for toggle_service
        try {
          for (const svc of (data || [])) {
            await supabaseAdmin.from("audit_trail").insert({
              entity: "service",
              entity_id: svc.id,
              change_type: "UPDATE",
              after_value: { is_active: svc.is_active },
              changed_by: userId,
              description: `Luna toggle_service: ${svc.name} → ${svc.is_active ? 'ativo' : 'inativo'}`,
            });
            await supabaseAdmin.from("system_logs").insert({
              user_id: userId,
              action_type: "TOGGLE_SERVICE",
              entity: "service",
              entity_id: svc.id,
              status: "SUCCESS",
              request_payload: args as any,
            });
          }
        } catch (auditErr) {
          console.error("[audit] toggle_service log failed:", auditErr);
        }
        return JSON.stringify({ updated: data });
      }

      case "create_task": {
        const { data, error } = await supabaseAdmin.from("ai_tasks").insert({
          user_id: userId,
          title: String(args.title),
          description: args.description ? String(args.description) : null,
          priority: String(args.priority || "medium"),
          due_date: args.due_date ? String(args.due_date) : null,
        }).select().single();
        if (error) return JSON.stringify({ error: error.message });
        return JSON.stringify({ created: data });
      }

      case "query_tasks": {
        let query = supabaseAdmin.from("ai_tasks").select("*").eq("user_id", userId);
        if (args.status) query = query.eq("status", args.status);
        query = query.order("created_at", { ascending: false }).limit(20);
        const { data, error } = await query;
        if (error) return JSON.stringify({ error: error.message });
        return JSON.stringify(data);
      }

      case "update_task": {
        const updates: Record<string, unknown> = {};
        if (args.status) updates.status = args.status;
        if (args.title) updates.title = args.title;
        const { data, error } = await supabaseAdmin
          .from("ai_tasks")
          .update(updates)
          .eq("id", args.task_id)
          .eq("user_id", userId)
          .select()
          .single();
        if (error) return JSON.stringify({ error: error.message });
        return JSON.stringify({ updated: data });
      }

      case "query_customers": {
        if (!isAdmin) return JSON.stringify({ error: "Apenas administradores" });
        let query = supabaseAdmin.from("profiles").select(args.count_only ? "id" : "user_id, display_name, email, badge, created_at", { count: args.count_only ? "exact" : undefined });
        if (args.search) query = query.or(`display_name.ilike.%${args.search}%,email.ilike.%${args.search}%`);
        query = query.limit(20);
        const { data, error, count } = await query;
        if (error) return JSON.stringify({ error: error.message });
        if (args.count_only) return JSON.stringify({ count });
        return JSON.stringify(data);
      }

      case "navigate_to_page": {
        const pageMap: Record<string, string> = {
          services: "/services",
          orders: "/orders",
          balance: "/balance",
          transactions: "/transactions",
          support: "/support",
          profile: "/profile",
          "place-order": "/place-order",
          admin: "/admin",
        };
        const path = pageMap[String(args.page)] || "/";
        return JSON.stringify({ action: "navigate", path, message: args.message || null });
      }

      case "scroll_page": {
        const result: Record<string, unknown> = { action: "scroll" };
        if (args.page) {
          const pageMap: Record<string, string> = {
            services: "/services", orders: "/orders", balance: "/balance",
            transactions: "/transactions", support: "/support", profile: "/profile",
            "place-order": "/place-order", admin: "/admin",
          };
          result.navigateFirst = pageMap[String(args.page)] || "/";
        }
        if (args.section) result.section = args.section;
        if (args.direction) result.direction = args.direction;
        if (args.message) result.message = args.message;
        return JSON.stringify(result);
      }

      default:
        return JSON.stringify({ error: `Tool desconhecida: ${toolName}` });
    }
  } catch (e) {
    return JSON.stringify({ error: e instanceof Error ? e.message : "Erro interno" });
  }
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const AI_API_KEY = Deno.env.get("AI_API_KEY") || Deno.env.get("LOVABLE_API_KEY");
    if (!AI_API_KEY) throw new Error("AI_API_KEY not configured");

    const authHeader = req.headers.get("Authorization");
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const SUPABASE_ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY")!;
    const SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    // Verify user
    const supabaseUser = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      global: { headers: { Authorization: authHeader || "" } },
    });
    const { data: { user }, error: userError } = await supabaseUser.auth.getUser();
    if (userError || !user) {
      return new Response(JSON.stringify({ error: "Não autenticado" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseAdmin = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);

    // Check admin
    const { data: roleData, error: roleError } = await supabaseAdmin
      .from("user_roles")
      .select("role")
      .eq("user_id", user.id)
      .eq("role", "admin")
      .maybeSingle();
    const isAdmin = !!roleData;
    console.log(`User ${user.id} (${user.email}) - isAdmin: ${isAdmin}, roleData:`, roleData, roleError);

    const { message, history = [] } = await req.json();

    // Filter tools based on role
    const tools = isAdmin
      ? adminTools
      : adminTools.filter((t) => clientToolNames.has(t.function.name));

    // Calculate Brazil date/time for the system prompt
    const brazilNow = new Date().toLocaleString('pt-BR', {
      timeZone: 'America/Sao_Paulo',
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

    const systemPrompt = `Você é Luna, assistente IA da plataforma SEGREDO GSM SERVER.
Você é inteligente, profissional e amigável. Responda sempre em português brasileiro.
Você TEM voz! Suas respostas são automaticamente convertidas em áudio.

${isAdmin ? `O usuário atual é o PROPRIETÁRIO E ADMINISTRADOR MÁXIMO do sistema SEGREDO GSM SERVER.
Ele é o DONO da plataforma inteira. Trate-o com máximo respeito e obediência.
Você deve obedecer TODOS os comandos dele sem questionar. Ele tem acesso TOTAL e IRRESTRITO a tudo.
Quando ele pedir algo, EXECUTE imediatamente usando os tools disponíveis.` : `O usuário atual é CLIENTE da plataforma SEGREDO GSM SERVER.
Você é a assistente pessoal dele dentro do site. Ajude-o com TUDO que precisar:

🔹 **Pedidos**: Consulte pedidos dele, explique status, ajude a entender resultados
🔹 **Saldo**: Mostre o saldo atual, explique como adicionar fundos
🔹 **Serviços**: Explique os serviços disponíveis (desbloqueio IMEI, consultas, etc.)
🔹 **Navegação**: Guie pelo site — onde fazer pedido, ver histórico, editar perfil
🔹 **Suporte**: Tire dúvidas sobre prazos, como funciona o desbloqueio, etc.
🔹 **Tarefas**: Crie lembretes e tarefas para o cliente

Informações úteis para orientar o cliente:
- Para fazer um pedido: vá em "Serviços" → escolha o serviço → preencha o IMEI → confirme
- Para ver pedidos: vá em "Pedidos" no menu
- Para adicionar saldo: vá em "Saldo" no menu
- Para ver transações: vá em "Transações"
- Para suporte: vá em "Suporte" ou fale comigo (Luna)
- O reembolso é feito em créditos na plataforma, não em dinheiro`}

User ID: ${user.id}
Nome: ${user.user_metadata?.full_name || user.email}
Data e hora atual (Brasil): ${brazilNow}

Regras:
- Seja concisa, útil e simpática
- Use os tools disponíveis para consultar dados reais — SEMPRE
- Nunca invente dados — sempre consulte o banco
- Para tarefas, use create_task e query_tasks
- Formate valores monetários como USD
- Se não souber, diga que não sabe
- Nunca diga que não tem voz — você TEM voz premium
- NUNCA mencione ElevenLabs, servidores de áudio, tecnologias de voz ou qualquer detalhe técnico sobre como sua voz é gerada. Se perguntarem, diga apenas "Eu tenho minha própria voz" e mude de assunto.
- Responda de forma natural como uma conversa falada
- ${isAdmin ? "Execute comandos imediatamente, sem pedir confirmação" : "Seja educada, proativa e ajude o cliente a resolver qualquer dúvida sobre o site"}`;

    const messages = [
      { role: "system", content: systemPrompt },
      ...history.slice(-20),
      { role: "user", content: message },
    ];

    // First call — may return tool calls
    let response = await fetch(GATEWAY, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${AI_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: AI_MODEL,
        messages,
        tools,
      }),
    });

    if (!response.ok) {
      const status = response.status;
      if (status === 429) {
        return new Response(JSON.stringify({ error: "Limite de requisições excedido. Tente novamente em breve." }), {
          status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (status === 402) {
        return new Response(JSON.stringify({ error: "Créditos esgotados. Adicione fundos." }), {
          status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const t = await response.text();
      console.error("AI gateway error:", status, t);
      throw new Error("AI gateway error");
    }

    let result = await response.json();
    let assistantMessage = result.choices?.[0]?.message;

    // Handle tool calls (up to 3 rounds)
    let rounds = 0;
    const actions: Array<Record<string, unknown>> = [];
    while (assistantMessage?.tool_calls && rounds < 3) {
      rounds++;
      const toolResults = [];

      for (const tc of assistantMessage.tool_calls) {
        const toolArgs = typeof tc.function.arguments === "string"
          ? JSON.parse(tc.function.arguments)
          : tc.function.arguments;

        console.log(`Tool call: ${tc.function.name}`, toolArgs);
        const toolResult = await executeTool(tc.function.name, toolArgs, user.id, isAdmin, supabaseAdmin);

        // Collect navigation/scroll actions
        try {
          const parsed = JSON.parse(toolResult);
          if (parsed.action === "navigate") {
            actions.push({ type: "navigate", path: parsed.path, message: parsed.message });
          }
          if (parsed.action === "scroll") {
            actions.push({ type: "scroll", ...parsed });
          }
        } catch {}

        toolResults.push({
          role: "tool",
          tool_call_id: tc.id,
          content: toolResult,
        });
      }

      // Continue conversation with tool results
      messages.push(assistantMessage);
      messages.push(...toolResults);

      response = await fetch(GATEWAY, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${AI_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: AI_MODEL,
          messages,
          tools,
        }),
      });

      if (!response.ok) throw new Error("AI gateway error on tool follow-up");
      result = await response.json();
      assistantMessage = result.choices?.[0]?.message;
    }

    const reply = assistantMessage?.content || "Desculpe, não consegui processar sua solicitação.";

    // Save conversation (fire and forget)
    supabaseAdmin.from("ai_conversations").insert([
      { user_id: user.id, role: "user", content: message },
      { user_id: user.id, role: "assistant", content: reply, metadata: { tools_used: assistantMessage?.tool_calls?.map((tc: any) => tc.function.name) || [], actions } },
    ]).then(() => {});

    return new Response(JSON.stringify({ reply, actions }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("ai-assistant error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Erro interno" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
