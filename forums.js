import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

const SUPABASE_URL = "https://wgucjikrstoayngqrydm.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_J5PdQUpqnvSdXfFHNeNjXg_s45EL6h9";
const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
const CHESS_API_URL = "https://api.chess.com/pub";
const DEFAULT_AVATAR_URL = "./user-image.007dad08.svg";

const headings = {
    official_information: "Official Information",
    community: "The Community",
    support_appeals: "Support & Appeals",
};

const elements = {
    authForm: document.getElementById("auth-form"),
    authHeading: document.getElementById("auth-heading"),
    authIcon: document.getElementById("auth-icon"),
    authMessage: document.getElementById("auth-message"),
    authAvatar: document.getElementById("auth-avatar"),
    authStatus: document.getElementById("auth-status"),
    authSubmit: document.getElementById("auth-submit"),
    authToggle: document.getElementById("auth-toggle"),
    authSignout: document.getElementById("auth-signout"),
    authChessUsername: document.getElementById("auth-chess-username"),
    usernameField: document.getElementById("username-field"),
    chessProfileForm: document.getElementById("chess-profile-form"),
    profileChessUsername: document.getElementById("profile-chess-username"),
    profileChessSubmit: document.getElementById("profile-chess-submit"),
    profileChessStatus: document.getElementById("profile-chess-status"),
    createBoardToggle: document.getElementById("create-board-toggle"),
    createBoardForm: document.getElementById("create-board-form"),
    createBoardSubmit: document.getElementById("create-board-submit"),
    createBoardStatus: document.getElementById("create-board-status"),
    newBoardHeading: document.getElementById("new-board-heading"),
    newBoardName: document.getElementById("new-board-name"),
    newBoardIcon: document.getElementById("new-board-icon"),
    boardDirectory: document.getElementById("board-directory"),
    boardView: document.getElementById("board-view"),
    boardIcon: document.getElementById("board-icon"),
    boardHeading: document.getElementById("board-heading"),
    boardTitle: document.getElementById("board-title"),
    deleteBoardButton: document.getElementById("delete-board-button"),
    boardAccessNote: document.getElementById("board-access-note"),
    boardViewStatus: document.getElementById("board-view-status"),
    boardThreadList: document.getElementById("board-thread-list"),
    createThreadForm: document.getElementById("create-thread-form"),
    threadTitle: document.getElementById("thread-title"),
    threadBody: document.getElementById("thread-body"),
    threadSubmit: document.getElementById("thread-submit"),
    threadFormStatus: document.getElementById("thread-form-status"),
    threadView: document.getElementById("thread-view"),
    threadViewTitle: document.getElementById("thread-view-title"),
    threadViewAuthor: document.getElementById("thread-view-author"),
    threadViewBody: document.getElementById("thread-view-body"),
    deleteThreadButton: document.getElementById("delete-thread-button"),
    threadCommentCount: document.getElementById("thread-comment-count"),
    backToBoard: document.getElementById("back-to-board"),
    commentList: document.getElementById("comment-list"),
    commentForm: document.getElementById("comment-form"),
    commentBody: document.getElementById("comment-body"),
    commentSubmit: document.getElementById("comment-submit"),
    commentStatus: document.getElementById("comment-status"),
    recentThreadList: document.getElementById("recent-thread-list"),
    boardCount: document.getElementById("forum-board-count"),
    threadCount: document.getElementById("forum-thread-count"),
    commentCount: document.getElementById("forum-comment-count"),
    memberCount: document.getElementById("forum-member-count"),
    latestThread: document.getElementById("forum-latest-thread"),
    statsStatus: document.getElementById("forum-stats-status"),
    connectionStatus: document.getElementById("forum-connection-status"),
    search: document.getElementById("forum-search"),
    searchButton: document.getElementById("forum-search-button"),
};

const boardLists = {
    official_information: document.getElementById("board-list-official"),
    community: document.getElementById("board-list-community"),
    support_appeals: document.getElementById("board-list-support"),
};

let isSigningUp = false;
let currentUser = null;
let currentProfile = null;
let isStaff = false;
let isOwner = false;
let boards = [];
let boardCommentCounts = new Map();
let currentBoard = null;
let currentThreads = [];
let currentThread = null;
let threadCommentCounts = new Map();
let recentThreadCommentCounts = new Map();
let forumDataReady = false;
let realtimeConnected = false;

function makeElement(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
}

function setStatus(element, message, isError = false) {
    element.textContent = message;
    element.classList.toggle("text-red-400", isError);
    element.classList.toggle("text-zinc-400", !isError);
}

function usernameFor(record) {
    return record.forum_profiles?.chess_username || record.forum_profiles?.username || "Community member";
}

function safeChessAvatarUrl(value) {
    try {
        const url = new URL(value);
        return url.protocol === "https:" && url.hostname === "images.chesscomfiles.com"
            ? url.href
            : DEFAULT_AVATAR_URL;
    } catch {
        return DEFAULT_AVATAR_URL;
    }
}

function setAvatarSource(image, url) {
    image.onerror = () => {
        image.onerror = null;
        image.src = DEFAULT_AVATAR_URL;
    };
    image.src = safeChessAvatarUrl(url);
}

function appendChessAvatar(parent, profile) {
    const image = makeElement(
        "img",
        "h-7 w-7 shrink-0 rounded-full object-cover ring-1 ring-white/10",
    );
    image.width = 28;
    image.height = 28;
    image.loading = "lazy";
    image.alt = profile?.chess_username
        ? `${profile.chess_username} Chess.com profile picture`
        : "Default profile picture";
    setAvatarSource(image, profile?.avatar_url);
    parent.append(image);
}

function appendStaffBadge(parent) {
    parent.append(makeElement(
        "span",
        "inline-flex shrink-0 items-center rounded-full border border-primary/30 bg-primary/10 px-2 py-1 text-[8px] font-semibold leading-none tracking-[0.12em] text-primary",
        "STAFF",
    ));
}

function appendOwnerBadge(parent) {
    const badge = makeElement("span", "owner-badge", "OWNER");
    badge.setAttribute("aria-label", "PurpleChess owner");
    badge.title = "PurpleChess owner";
    parent.append(badge);
}

function appendAuthorName(parent, record, className = "") {
    const author = makeElement("span", "inline-flex items-center gap-1.5");
    appendChessAvatar(author, record.forum_profiles);
    author.append(makeElement("span", className, usernameFor(record)));
    if (record.forum_profiles?.is_owner) {
        appendOwnerBadge(author);
    } else if (record.forum_profiles?.is_staff) {
        appendStaffBadge(author);
    }
    parent.append(author);
}

function makeDeleteButton(label, onClick) {
    const button = makeElement(
        "button",
        "shrink-0 rounded-lg border border-red-500/30 px-3 py-2 text-[10px] font-bold uppercase tracking-widest text-red-300 hover:bg-red-500/10",
        "Delete",
    );
    button.type = "button";
    button.setAttribute("aria-label", label);
    button.title = label;
    button.addEventListener("click", onClick);
    return button;
}

function formattedDate(value) {
    return new Date(value).toLocaleString(undefined, {
        dateStyle: "medium",
        timeStyle: "short",
    });
}

function forumUrl(boardSlug, threadId) {
    const url = new URL(window.location.href);
    url.search = "";
    if (boardSlug) url.searchParams.set("board", boardSlug);
    if (threadId) url.searchParams.set("thread", threadId);
    return `${url.pathname}${url.search}`;
}

function updateAuthUI() {
    const signedIn = Boolean(currentUser);
    const profileLoaded = Boolean(currentProfile);
    const needsChessProfile = signedIn && profileLoaded && !currentProfile.chess_username;
    const canPost = signedIn && profileLoaded && !needsChessProfile;
    elements.authForm.classList.toggle("hidden", signedIn);
    elements.authSignout.classList.toggle("hidden", !signedIn);
    elements.chessProfileForm.classList.toggle("hidden", !needsChessProfile);
    elements.authIcon.textContent = signedIn ? "account_circle" : "person";
    elements.authIcon.classList.toggle("hidden", signedIn);
    elements.authAvatar.classList.toggle("hidden", !signedIn);
    if (signedIn) {
        elements.authAvatar.alt = currentProfile?.chess_username
            ? `${currentProfile.chess_username} Chess.com profile picture`
            : "Chess.com profile picture";
        setAvatarSource(elements.authAvatar, currentProfile?.avatar_url);
    }
    elements.authHeading.replaceChildren();
    const greeting = makeElement("span", "inline-flex flex-wrap items-center gap-x-2 gap-y-1");
    greeting.append(makeElement(
        "span",
        "",
        signedIn
            ? `Welcome, ${currentProfile?.chess_username || currentUser.user_metadata?.chess_username || "member"}!`
            : "Join the discussion",
    ));
    if (signedIn && isOwner) {
        appendOwnerBadge(greeting);
    } else if (signedIn && isStaff) {
        appendStaffBadge(greeting);
    }
    elements.authHeading.append(greeting);
    elements.authMessage.textContent = !signedIn
        ? "Create an account or sign in to post threads and comments."
        : canPost
            ? "You can create forums, start discussions, and comment."
            : profileLoaded
                ? "Link your Chess.com account to verify PurpleChess membership before posting."
                : "Loading your forum profile...";
    elements.createBoardSubmit.disabled = !canPost;
    elements.threadSubmit.disabled = !canPost;
    elements.commentSubmit.disabled = !canPost;

    setStatus(
        elements.createBoardStatus,
        canPost ? "Your new forum will be public." : needsChessProfile ? "Link your Chess.com account to create a forum." : "Sign in to create a forum.",
    );
    setStatus(
        elements.threadFormStatus,
        canPost ? "Posting as a signed-in member." : needsChessProfile ? "Link your Chess.com account to start a discussion." : "Sign in to start a discussion.",
    );
    setStatus(
        elements.commentStatus,
        canPost ? "Posting as a signed-in member." : needsChessProfile ? "Link your Chess.com account to comment." : "Sign in to comment.",
    );
}

function setAuthMode(signingUp) {
    isSigningUp = signingUp;
    elements.usernameField.classList.toggle("hidden", !signingUp);
    elements.authChessUsername.required = signingUp;
    elements.authChessUsername.disabled = !signingUp;
    elements.authSubmit.textContent = signingUp ? "Create account" : "Sign in";
    elements.authToggle.textContent = signingUp
        ? "Already have an account? Sign in"
        : "Need an account? Sign up";
    document.getElementById("auth-password").autocomplete = signingUp
        ? "new-password"
        : "current-password";
    elements.authStatus.textContent = "";
}

async function fetchChessApiJson(url, description) {
    const response = await fetch(url, {
        headers: { Accept: "application/json" },
        cache: "no-cache",
    });
    if (!response.ok) {
        throw new Error(`${description} returned HTTP ${response.status}.`);
    }
    return response.json();
}

async function verifyPurpleChessAccount(input) {
    const requestedUsername = input.trim();
    if (!/^[A-Za-z0-9_-]{3,25}$/.test(requestedUsername)) {
        throw new Error("Enter a valid Chess.com username.");
    }

    const members = await fetchChessApiJson(
        `${CHESS_API_URL}/club/purplechess/members`,
        "PurpleChess membership verification",
    );
    if (!members
        || typeof members !== "object"
        || !["weekly", "monthly", "all_time"].some((group) => Array.isArray(members[group]))) {
        throw new Error("Chess.com returned an invalid PurpleChess member list.");
    }
    const member = ["weekly", "monthly", "all_time"]
        .flatMap((group) => Array.isArray(members[group]) ? members[group] : [])
        .find((entry) =>
            typeof entry.username === "string"
            && entry.username.toLowerCase() === requestedUsername.toLowerCase(),
        );
    if (!member) {
        throw new Error("That Chess.com username is not a current member of PurpleChess.");
    }

    const profile = await fetchChessApiJson(
        `${CHESS_API_URL}/player/${encodeURIComponent(member.username)}`,
        "Chess.com profile lookup",
    );
    if (typeof profile.username !== "string"
        || profile.username.toLowerCase() !== member.username.toLowerCase()) {
        throw new Error("Chess.com returned a profile that did not match the club member.");
    }

    const avatarUrl = typeof profile.avatar === "string"
        ? safeChessAvatarUrl(profile.avatar)
        : DEFAULT_AVATAR_URL;
    return {
        username: profile.username,
        avatarUrl: avatarUrl === DEFAULT_AVATAR_URL ? null : avatarUrl,
    };
}

function clearStaticBoardRows() {
    for (const list of Object.values(boardLists)) {
        list.replaceChildren(
            makeElement("p", "p-5 text-sm text-zinc-400 font-tech", "Loading forums..."),
        );
    }
}

function renderBoardDirectory() {
    const searchTerm = elements.search.value.trim().toLocaleLowerCase();
    for (const list of Object.values(boardLists)) list.replaceChildren();

    const filteredBoards = boards.filter((board) =>
        `${board.name} ${board.description} ${headings[board.heading]}`
            .toLocaleLowerCase()
            .includes(searchTerm),
    );

    for (const [heading, list] of Object.entries(boardLists)) {
        const headingBoards = filteredBoards.filter((board) => board.heading === heading);
        if (!headingBoards.length) {
            list.append(
                makeElement(
                    "p",
                    "p-5 text-sm text-zinc-400 font-tech",
                    searchTerm ? "No forums match your search." : "No forums here yet.",
                ),
            );
            continue;
        }

        for (const board of headingBoards) {
            const row = makeElement(
                "div",
                "forum-row flex items-center gap-4 p-5 md:px-6 border-b border-white/5 hover:bg-white/5 group transition-colors",
            );
            const link = makeElement("a", "flex flex-grow items-center gap-4 min-w-0");
            link.href = forumUrl(board.slug);
            const iconWrap = makeElement(
                "div",
                "w-12 h-12 rounded-xl bg-primary/10 flex-shrink-0 flex items-center justify-center text-primary group-hover:scale-110 transition-transform",
            );
            iconWrap.append(makeElement("span", "material-symbols-outlined text-2xl", board.icon));

            const detail = makeElement("div", "flex-grow min-w-0");
            detail.append(
                makeElement(
                    "h3",
                    "font-bold text-white text-base md:text-lg font-tech uppercase tracking-wide group-hover:text-primary transition-colors break-words",
                    board.name,
                ),
                makeElement("p", "text-xs md:text-sm text-zinc-400 font-tech mt-1", board.description),
            );
            if (board.private_posts) {
                detail.append(
                    makeElement("p", "mt-2 text-[10px] uppercase tracking-widest text-red-400 font-tech", "Private threads · author and staff only"),
                );
            }

            const count = boardCommentCounts.get(board.id) ?? 0;
            const countBox = makeElement("div", "text-right shrink-0 min-w-[80px]");
            countBox.append(
                makeElement("div", "text-sm font-bold text-white font-tech", count.toLocaleString()),
                makeElement("div", "text-[10px] text-zinc-500 uppercase tracking-widest font-tech", "Comments"),
            );
            link.append(iconWrap, detail, countBox);
            row.append(link);
            if (isStaff) {
                row.append(makeDeleteButton("Delete this forum", () => deleteBoard(board)));
            }
            list.append(row);
        }
    }
}

async function loadBoards() {
    const { data, error } = await supabase
        .from("forum_boards")
        .select("id, slug, heading, name, description, icon, private_posts, created_at")
        .order("heading")
        .order("name");
    if (error) throw error;

    const { data: counts, error: countError } = await supabase
        .from("forum_board_comment_counts")
        .select("board_id, comment_count");
    if (countError) throw countError;

    boards = data;
    boardCommentCounts = new Map(counts.map((row) => [row.board_id, Number(row.comment_count)]));
    renderBoardDirectory();
}

function renderRecentThreads(threads) {
    elements.recentThreadList.replaceChildren();
    if (!threads.length) {
        elements.recentThreadList.append(
            makeElement("p", "p-3 text-xs text-zinc-400 font-tech", "No recent threads yet."),
        );
        return;
    }

    for (const thread of threads) {
        const board = thread.forum_boards;
        const button = makeElement(
            "a",
            "flex flex-col gap-1 p-3 rounded-xl hover:bg-white/5 transition-colors group",
        );
        button.href = forumUrl(board.slug, thread.id);
        const byline = makeElement("span", "text-[10px] text-zinc-500 font-tech uppercase tracking-widest");
        byline.append(makeElement("span", "", `${board.name} · `));
        appendAuthorName(byline, thread);
        button.append(
            makeElement("span", "text-sm font-bold text-white font-tech truncate group-hover:text-primary transition-colors", thread.title),
            byline,
            makeElement(
                "span",
                "text-[10px] text-zinc-500 font-tech",
                `${recentThreadCommentCounts.get(thread.id) ?? 0} comments · ${formattedDate(thread.created_at)}`,
            ),
        );
        elements.recentThreadList.append(button);
    }
}

async function loadRecentThreads() {
    const { data, error } = await supabase
        .from("forum_threads")
        .select("id, title, created_at, forum_profiles(username, chess_username, avatar_url, is_staff, is_owner), forum_boards!inner(name, slug)")
        .order("created_at", { ascending: false })
        .limit(5);
    if (error) throw error;

    recentThreadCommentCounts = new Map();
    if (data.length) {
        const { data: counts, error: countError } = await supabase
            .from("forum_thread_comment_counts")
            .select("thread_id, comment_count")
            .in("thread_id", data.map((thread) => thread.id));
        if (countError) throw countError;
        recentThreadCommentCounts = new Map(
            counts.map((row) => [row.thread_id, Number(row.comment_count)]),
        );
    }
    renderRecentThreads(data);
    elements.latestThread.textContent = data.length ? formattedDate(data[0].created_at) : "None yet";
}

async function loadStats() {
    const [boardResult, threadResult, commentResult, memberResult] = await Promise.all([
        supabase.from("forum_boards").select("id", { count: "exact", head: true }),
        supabase.from("forum_threads").select("id", { count: "exact", head: true }),
        supabase.from("forum_comments").select("id", { count: "exact", head: true }),
        supabase.from("forum_profiles").select("user_id", { count: "exact", head: true }),
    ]);
    const error = boardResult.error || threadResult.error || commentResult.error || memberResult.error;
    if (error) throw error;

    elements.boardCount.textContent = (boardResult.count ?? 0).toLocaleString();
    elements.threadCount.textContent = (threadResult.count ?? 0).toLocaleString();
    elements.commentCount.textContent = (commentResult.count ?? 0).toLocaleString();
    elements.memberCount.textContent = (memberResult.count ?? 0).toLocaleString();
    elements.statsStatus.textContent = "";
}

function threadCountFor(threadId) {
    return threadCommentCounts.get(threadId) ?? 0;
}

function renderBoardThreads() {
    const searchTerm = elements.search.value.trim().toLocaleLowerCase();
    const visibleThreads = currentThreads.filter((thread) =>
        `${thread.title} ${thread.body} ${usernameFor(thread)}`
            .toLocaleLowerCase()
            .includes(searchTerm),
    );

    elements.boardThreadList.replaceChildren();
    if (!visibleThreads.length) {
        const message = searchTerm
            ? "No threads match your search."
            : "Nothing here! Be the first to say it!";
        elements.boardThreadList.append(
            makeElement("p", "p-6 text-sm text-zinc-400 font-tech", message),
        );
        return;
    }

    for (const thread of visibleThreads) {
        const row = makeElement("div", "flex items-start hover:bg-white/[0.03] transition-colors");
        const link = makeElement("a", "block flex-grow p-5 md:px-6 min-w-0");
        link.href = forumUrl(currentBoard.slug, thread.id);
        link.append(
            makeElement("h3", "text-lg font-bold text-white font-tech break-words hover:text-primary", thread.title),
            makeElement("p", "mt-2 text-sm text-zinc-300 font-tech whitespace-pre-wrap break-words line-clamp-3", thread.body),
        );
        const meta = makeElement("div", "mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] uppercase tracking-widest text-zinc-500 font-tech");
        appendAuthorName(meta, thread);
        meta.append(
            makeElement("time", "", formattedDate(thread.created_at)),
            makeElement("span", "text-primary", `${threadCountFor(thread.id).toLocaleString()} comments`),
        );
        link.append(meta);
        row.append(link);
        if (isStaff) {
            row.append(makeDeleteButton("Delete this thread", () => deleteThread(thread)));
        }
        elements.boardThreadList.append(row);
    }
}

function renderComments(comments) {
    elements.commentList.replaceChildren();
    elements.threadCommentCount.textContent = `${comments.length.toLocaleString()} comments`;
    if (!comments.length) {
        elements.commentList.append(
            makeElement("p", "text-sm text-zinc-400 font-tech", "Nothing here! Be the first to say it!"),
        );
        return;
    }

    for (const comment of comments) {
        const item = makeElement("article", "rounded-xl border border-white/5 bg-white/[0.03] p-4");
        const meta = makeElement("div", "mb-2 flex flex-wrap gap-x-3 gap-y-1 text-[10px] uppercase tracking-widest text-zinc-500 font-tech");
        appendAuthorName(meta, comment, "text-zinc-300");
        meta.append(makeElement("time", "", formattedDate(comment.created_at)));
        item.append(
            meta,
            makeElement("p", "text-sm text-zinc-200 font-tech whitespace-pre-wrap break-words", comment.body),
        );
        if (isStaff) {
            item.append(makeDeleteButton("Delete this comment", () => deleteComment(comment)));
        }
        elements.commentList.append(item);
    }
}

async function loadComments(threadId) {
    const { data, error } = await supabase
        .from("forum_comments")
        .select("id, body, created_at, forum_profiles(username, chess_username, avatar_url, is_staff, is_owner)")
        .eq("thread_id", threadId)
        .order("created_at", { ascending: true })
        .limit(500);
    if (error) throw error;

    const { count, error: countError } = await supabase
        .from("forum_thread_comment_counts")
        .select("comment_count")
        .eq("thread_id", threadId)
        .maybeSingle();
    if (countError) throw countError;

    if (currentThread?.id === threadId) {
        renderComments(data);
        elements.threadCommentCount.textContent = `${Number(count?.comment_count ?? 0).toLocaleString()} comments`;
    }
}

async function loadBoardThreadCounts(threads) {
    threadCommentCounts = new Map();
    if (!threads.length) return;

    const { data, error } = await supabase
        .from("forum_thread_comment_counts")
        .select("thread_id, comment_count")
        .in("thread_id", threads.map((thread) => thread.id));
    if (error) throw error;
    threadCommentCounts = new Map(data.map((row) => [row.thread_id, Number(row.comment_count)]));
}

function renderBoardRoute() {
    const params = new URLSearchParams(window.location.search);
    const boardSlug = params.get("board");
    const threadId = params.get("thread");
    currentBoard = boards.find((board) => board.slug === boardSlug) || null;

    elements.boardDirectory.classList.toggle("hidden", Boolean(boardSlug));
    elements.boardView.classList.toggle("hidden", !boardSlug);
    elements.threadView.classList.toggle("hidden", !threadId);
    elements.boardThreadList.classList.toggle("hidden", Boolean(threadId));
    elements.createThreadForm.classList.toggle("hidden", Boolean(threadId) || !currentBoard);

    if (!boardSlug) return;
    if (!currentBoard) {
        elements.boardTitle.textContent = "Forum not found";
        elements.boardHeading.textContent = "";
        elements.deleteBoardButton.classList.add("hidden");
        elements.boardThreadList.classList.remove("hidden");
        elements.boardThreadList.replaceChildren(
            makeElement("p", "p-6 text-sm text-zinc-400 font-tech", "This forum does not exist or is unavailable."),
        );
        elements.createThreadForm.classList.add("hidden");
        return;
    }

    elements.boardIcon.textContent = currentBoard.icon;
    elements.boardHeading.textContent = headings[currentBoard.heading];
    elements.boardTitle.textContent = currentBoard.name;
    elements.deleteBoardButton.classList.toggle("hidden", !isStaff);
    elements.boardAccessNote.textContent = currentBoard.private_posts
        ? "Threads here are private. Only the thread author and authorized staff can view or comment."
        : currentBoard.description;
    elements.backToBoard.href = forumUrl(currentBoard.slug);
    elements.threadFormStatus.textContent = currentBoard.private_posts
        ? "Only you and authorized staff will be able to view this thread."
        : "Posting as a signed-in member.";
}

async function loadBoardPage() {
    renderBoardRoute();
    if (!currentBoard) return;

    currentThread = null;
    const params = new URLSearchParams(window.location.search);
    const threadId = params.get("thread");
    elements.boardViewStatus.textContent = "";
    if (threadId) {
        elements.createThreadForm.classList.add("hidden");
        elements.boardThreadList.classList.add("hidden");
        elements.threadView.classList.remove("hidden");

        const { data: thread, error } = await supabase
            .from("forum_threads")
            .select("id, title, body, user_id, created_at, forum_profiles(username, chess_username, avatar_url, is_staff, is_owner)")
            .eq("id", threadId)
            .eq("board_id", currentBoard.id)
            .maybeSingle();
        if (error) throw error;
        if (!thread) {
            elements.threadView.classList.add("hidden");
            elements.boardViewStatus.textContent = "This thread is unavailable or you do not have access.";
            elements.boardThreadList.classList.remove("hidden");
            elements.boardThreadList.replaceChildren(
                makeElement("p", "p-6 text-sm text-zinc-400 font-tech", "This thread is unavailable or you do not have access."),
            );
            elements.commentList.replaceChildren();
            return;
        }

        currentThread = thread;
        elements.threadViewTitle.textContent = thread.title;
        elements.threadViewAuthor.replaceChildren();
        appendAuthorName(elements.threadViewAuthor, thread);
        elements.threadViewAuthor.append(makeElement("span", "", ` · ${formattedDate(thread.created_at)}`));
        elements.deleteThreadButton.classList.toggle("hidden", !isStaff);
        elements.threadViewBody.textContent = thread.body;
        setStatus(
            elements.commentStatus,
            currentUser ? "Posting as a signed-in member." : "Sign in to comment.",
        );
        await loadComments(thread.id);
        return;
    }

    currentThread = null;
    elements.threadView.classList.add("hidden");
    elements.deleteThreadButton.classList.add("hidden");
    elements.boardThreadList.classList.remove("hidden");
    elements.createThreadForm.classList.remove("hidden");
    elements.boardThreadList.replaceChildren(
        makeElement("p", "p-6 text-sm text-zinc-400 font-tech", "Loading discussions..."),
    );
    const { data, error } = await supabase
        .from("forum_threads")
        .select("id, title, body, user_id, created_at, forum_profiles(username, chess_username, avatar_url, is_staff, is_owner)")
        .eq("board_id", currentBoard.id)
        .order("created_at", { ascending: false })
        .limit(100);
    if (error) throw error;

    currentThreads = data;
    await loadBoardThreadCounts(data);
    renderBoardThreads();
}

async function refreshForumData() {
    await loadStaffStatus();
    await loadBoards();
    await loadBoardPage();
    await Promise.all([loadRecentThreads(), loadStats()]);
    forumDataReady = true;
    setStatus(
        elements.connectionStatus,
        realtimeConnected ? "Live forums connected." : "Forums loaded.",
    );
}

async function loadStaffStatus() {
    if (!currentUser) {
        currentProfile = null;
        isStaff = false;
        isOwner = false;
        updateAuthUI();
        return;
    }

    const [staffResult, profileResult] = await Promise.all([
        supabase.rpc("is_forum_staff"),
        supabase
            .from("forum_profiles")
            .select("is_owner, chess_username, avatar_url")
            .eq("user_id", currentUser.id)
            .single(),
    ]);
    if (staffResult.error) throw staffResult.error;
    if (profileResult.error) throw profileResult.error;
    currentProfile = profileResult.data;
    isStaff = staffResult.data === true;
    isOwner = currentProfile.is_owner === true;
    updateAuthUI();
}

function renderCurrentSearch() {
    if (currentBoard && !new URLSearchParams(window.location.search).has("thread")) {
        renderBoardThreads();
    } else if (!new URLSearchParams(window.location.search).has("board")) {
        renderBoardDirectory();
    }
}

function handleForumError(error) {
    forumDataReady = false;
    const rawMessage = error?.message || "Forum data could not be loaded.";
    const message = rawMessage.includes("forum_boards") && rawMessage.includes("schema cache")
        ? "Forum database setup is incomplete. Run supabase/forums.sql in the Supabase SQL Editor."
        : rawMessage;
    setStatus(elements.connectionStatus, message, true);
    if (currentBoard) setStatus(elements.boardViewStatus, message, true);
    elements.statsStatus.textContent = message;
    elements.recentThreadList.replaceChildren(
        makeElement("p", "p-3 text-xs text-red-400 font-tech", "Could not load recent threads."),
    );
    for (const list of Object.values(boardLists)) {
        list.replaceChildren(makeElement("p", "p-5 text-sm text-red-400 font-tech", message));
    }
}

async function deleteBoard(board) {
    if (!isStaff || !window.confirm(`Delete "${board.name}" and all its discussions and comments?`)) return;
    try {
        const { error } = await supabase.from("forum_boards").delete().eq("id", board.id);
        if (error) throw error;
        window.location.assign(forumUrl());
    } catch (error) {
        setStatus(
            currentBoard ? elements.boardViewStatus : elements.connectionStatus,
            error.message || "Could not delete the forum.",
            true,
        );
    }
}

async function deleteThread(thread) {
    if (!isStaff || !window.confirm(`Delete "${thread.title}" and all its comments?`)) return;
    try {
        const { error } = await supabase.from("forum_threads").delete().eq("id", thread.id);
        if (error) throw error;
        if (currentThread?.id === thread.id && currentBoard) {
            window.location.assign(forumUrl(currentBoard.slug));
        } else {
            await refreshForumData();
        }
    } catch (error) {
        setStatus(elements.boardViewStatus, error.message || "Could not delete the thread.", true);
    }
}

async function deleteComment(comment) {
    if (!isStaff || !window.confirm("Delete this comment?")) return;
    try {
        const { error } = await supabase.from("forum_comments").delete().eq("id", comment.id);
        if (error) throw error;
        if (currentThread) await loadComments(currentThread.id);
        await Promise.all([loadBoards(), loadRecentThreads(), loadStats()]);
    } catch (error) {
        setStatus(elements.commentStatus, error.message || "Could not delete the comment.", true);
    }
}

elements.authForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    elements.authSubmit.disabled = true;
    setStatus(
        elements.authStatus,
        isSigningUp ? "Verifying PurpleChess membership..." : "Signing in...",
    );

    try {
        const email = document.getElementById("auth-email").value.trim();
        const password = document.getElementById("auth-password").value;
        const chessProfile = isSigningUp
            ? await verifyPurpleChessAccount(elements.authChessUsername.value)
            : null;
        if (isSigningUp) setStatus(elements.authStatus, "Creating your account...");
        const result = isSigningUp
            ? await supabase.auth.signUp({
                email,
                password,
                options: {
                    data: {
                        username: chessProfile.username,
                        chess_username: chessProfile.username,
                        avatar_url: chessProfile.avatarUrl,
                    },
                    emailRedirectTo: window.location.href.split("#")[0],
                },
            })
            : await supabase.auth.signInWithPassword({ email, password });

        if (result.error) throw result.error;
        if (isSigningUp && !result.data.session) {
            setAuthMode(false);
            setStatus(elements.authStatus, "Account created. Check your email to confirm it, then sign in.");
        } else {
            setStatus(elements.authStatus, isSigningUp ? "Account created and signed in." : "Signed in.");
        }
    } catch (error) {
        setStatus(elements.authStatus, error.message || "Authentication failed.", true);
    } finally {
        elements.authSubmit.disabled = false;
    }
});

elements.chessProfileForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!currentUser) {
        setStatus(elements.profileChessStatus, "Sign in before linking a Chess.com account.", true);
        return;
    }

    elements.profileChessSubmit.disabled = true;
    setStatus(elements.profileChessStatus, "Verifying PurpleChess membership...");
    try {
        const chessProfile = await verifyPurpleChessAccount(elements.profileChessUsername.value);
        setStatus(elements.profileChessStatus, "Saving your Chess.com profile...");
        const { data, error } = await supabase
            .from("forum_profiles")
            .update({
                chess_username: chessProfile.username,
                avatar_url: chessProfile.avatarUrl,
            })
            .eq("user_id", currentUser.id)
            .select("chess_username, avatar_url, is_owner")
            .single();
        if (error) throw error;

        currentProfile = data;
        await refreshForumData();
        setStatus(elements.connectionStatus, `Chess.com account linked: ${chessProfile.username}.`);
    } catch (error) {
        setStatus(
            currentProfile?.chess_username ? elements.connectionStatus : elements.profileChessStatus,
            error.message || "Could not link your Chess.com account.",
            true,
        );
    } finally {
        elements.profileChessSubmit.disabled = false;
    }
});

elements.authToggle.addEventListener("click", () => setAuthMode(!isSigningUp));

elements.authSignout.addEventListener("click", async () => {
    elements.authSignout.disabled = true;
    try {
        const { error } = await supabase.auth.signOut();
        if (error) throw error;
        setStatus(elements.authStatus, "You have signed out.");
    } catch (error) {
        setStatus(elements.authStatus, error.message || "Could not sign out.", true);
    } finally {
        elements.authSignout.disabled = false;
    }
});

elements.deleteBoardButton.addEventListener("click", () => {
    if (currentBoard) deleteBoard(currentBoard);
});

elements.deleteThreadButton.addEventListener("click", () => {
    if (currentThread) deleteThread(currentThread);
});

elements.createBoardToggle.addEventListener("click", () => {
    elements.createBoardForm.classList.toggle("hidden");
});

elements.createBoardForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!currentUser || !currentProfile?.chess_username) {
        setStatus(elements.createBoardStatus, "Sign in and link a verified Chess.com account before creating a forum.", true);
        return;
    }

    elements.createBoardSubmit.disabled = true;
    setStatus(elements.createBoardStatus, "Creating forum...");
    try {
        const name = elements.newBoardName.value.trim();
        const baseSlug = name.toLocaleLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
        const slug = `${baseSlug || "forum"}-${crypto.randomUUID().slice(0, 8)}`;
        const { data, error } = await supabase
            .from("forum_boards")
            .insert({
                slug,
                heading: elements.newBoardHeading.value,
                name,
                icon: elements.newBoardIcon.value,
                created_by: currentUser.id,
            })
            .select("slug")
            .single();
        if (error) throw error;
        window.location.assign(forumUrl(data.slug));
    } catch (error) {
        setStatus(elements.createBoardStatus, error.message || "Could not create the forum.", true);
    } finally {
        elements.createBoardSubmit.disabled = !currentUser || !currentProfile?.chess_username;
    }
});

elements.createThreadForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!currentUser || !currentProfile?.chess_username || !currentBoard) {
        setStatus(elements.threadFormStatus, "Sign in and link a verified Chess.com account before starting a discussion.", true);
        return;
    }

    elements.threadSubmit.disabled = true;
    setStatus(elements.threadFormStatus, "Publishing thread...");
    try {
        const { data, error } = await supabase
            .from("forum_threads")
            .insert({
                board_id: currentBoard.id,
                title: elements.threadTitle.value.trim(),
                body: elements.threadBody.value.trim(),
            })
            .select("id")
            .single();
        if (error) throw error;
        elements.createThreadForm.reset();
        setStatus(elements.threadFormStatus, "Thread posted. Opening your thread...");
        window.location.assign(forumUrl(currentBoard.slug, data.id));
    } catch (error) {
        setStatus(elements.threadFormStatus, error.message || "Could not publish the thread.", true);
    } finally {
        elements.threadSubmit.disabled = !currentUser || !currentProfile?.chess_username;
    }
});

elements.commentForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!currentUser || !currentProfile?.chess_username || !currentThread) {
        setStatus(elements.commentStatus, "Sign in and link a verified Chess.com account before commenting.", true);
        return;
    }

    elements.commentSubmit.disabled = true;
    setStatus(elements.commentStatus, "Publishing comment...");
    try {
        const { error } = await supabase.from("forum_comments").insert({
            thread_id: currentThread.id,
            body: elements.commentBody.value.trim(),
        });
        if (error) throw error;
        elements.commentForm.reset();
        setStatus(elements.commentStatus, "Comment posted.");
        await loadComments(currentThread.id).catch((refreshError) => {
            setStatus(elements.commentStatus, `Comment posted, but the list could not refresh: ${refreshError.message}`, true);
        });
        await Promise.all([loadBoards(), loadRecentThreads(), loadStats()]).catch((refreshError) => {
            elements.statsStatus.textContent = `Comment posted, but the forum counts could not refresh: ${refreshError.message}`;
        });
    } catch (error) {
        setStatus(elements.commentStatus, error.message || "Could not publish the comment.", true);
    } finally {
        elements.commentSubmit.disabled = !currentUser || !currentProfile?.chess_username;
    }
});

elements.search.addEventListener("input", renderCurrentSearch);
elements.searchButton.addEventListener("click", () => {
    const target = currentBoard ? elements.boardThreadList : elements.boardDirectory;
    target.scrollIntoView({ behavior: "smooth" });
    renderCurrentSearch();
});

window.addEventListener("popstate", () => {
    refreshForumData().catch(handleForumError);
});

supabase.auth.onAuthStateChange((_event, session) => {
    currentUser = session?.user || null;
    currentProfile = null;
    isStaff = false;
    isOwner = false;
    updateAuthUI();
    window.setTimeout(() => refreshForumData().catch(handleForumError), 0);
});

setAuthMode(false);
clearStaticBoardRows();
supabase.auth.getSession().then(({ data, error }) => {
    if (error) throw error;
    currentUser = data.session?.user || null;
    updateAuthUI();
    return refreshForumData();
}).catch(handleForumError);

supabase
    .channel("purplechess-forums")
    .on("postgres_changes", { event: "*", schema: "public", table: "forum_boards" }, () => {
        refreshForumData().catch(handleForumError);
    })
    .on("postgres_changes", { event: "*", schema: "public", table: "forum_threads" }, () => {
        refreshForumData().catch(handleForumError);
    })
    .on("postgres_changes", { event: "*", schema: "public", table: "forum_comments" }, (payload) => {
        const changedThreadId = payload.new?.thread_id || payload.old?.thread_id;
        refreshForumData().catch(handleForumError);
        if (currentThread && currentThread.id === changedThreadId) {
            loadComments(currentThread.id).catch(handleForumError);
        }
    })
    .subscribe((status) => {
        if (status === "SUBSCRIBED") {
            realtimeConnected = true;
            if (forumDataReady) setStatus(elements.connectionStatus, "Live forums connected.");
        } else if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
            realtimeConnected = false;
            setStatus(elements.connectionStatus, `Live updates unavailable (${status}).`, true);
        }
    });
