
import React, { useEffect, useMemo, useState } from "react";
import "./EmojiPicker.css";

const EMOJI_CATEGORIES = [
  {
    name: "Smileys",
    icon: "😀",
    emojis: [
      "😀", "😃", "😄", "😁", "😆", "😅", "🤣", "😂",
      "🙂", "🙃", "🫠", "😉", "😊", "😇", "🥰", "😍",
      "🤩", "😘", "😗", "☺️", "😚", "😙", "🥲", "😋",
      "😛", "😜", "🤪", "😝", "🤑", "🤗", "🤭", "🫢",
      "🫣", "🤫", "🤔", "🫡", "🤐", "🤨", "😐", "😑",
      "😶", "🫥", "😶‍🌫️", "😏", "😒", "🙄", "😬", "😮‍💨",
      "🤥", "🫨", "🙂‍↔️", "🙂‍↕️", "😌", "😔", "😪", "🤤",
      "😴", "😷", "🤒", "🤕", "🤢", "🤮", "🤧", "🥵",
      "🥶", "🥴", "😵", "😵‍💫", "🤯", "🤠", "🥳", "🥸",
      "😎", "🤓", "🧐", "😕", "🫤", "😟", "🙁", "☹️",
      "😮", "😯", "😲", "😳", "🥺", "🥹", "😦", "😧",
      "😨", "😰", "😥", "😢", "😭", "😱", "😖", "😣",
      "😞", "😓", "😩", "😫", "🥱", "😤", "😡", "😠",
      "🤬", "😈", "👿", "💀", "☠️", "💩", "🤡", "👹",
      "👺", "👻", "👽", "👾", "🤖", "🎃", "😺", "😸",
      "😹", "😻", "😼", "😽", "🙀", "😿", "😾"
    ],
  },
  {
    name: "People",
    icon: "👋",
    emojis: [
      "👋", "🤚", "🖐️", "✋", "🖖", "🫱", "🫲", "🫳",
      "🫴", "👌", "🤌", "🤏", "✌️", "🤞", "🫰", "🤟",
      "🤘", "🤙", "👈", "👉", "👆", "👇", "☝️", "🫵",
      "👍", "👎", "✊", "👊", "🤛", "🤜", "👏", "🙌",
      "🫶", "👐", "🤲", "🤝", "🙏", "✍️", "💅", "🤳",
      "💪", "🦾", "🦿", "🦵", "🦶", "👂", "🦻", "👃",
      "🧠", "🫀", "🫁", "🦷", "🦴", "👀", "👁️", "👅",
      "👄", "🫦", "👶", "🧒", "👦", "👧", "🧑", "👨",
      "👩", "🧔", "👱", "👴", "👵", "🙍", "🙎", "🙅",
      "🙆", "💁", "🙋", "🧏", "🙇", "🤦", "🤷", "👮",
      "🕵️", "💂", "🥷", "👷", "🫅", "🤴", "👸", "👳",
      "👲", "🧕", "🤵", "👰", "🤰", "🫃", "🫄", "🤱",
      "👼", "🎅", "🤶", "🧑‍🎄", "🦸", "🦹", "🧙", "🧚",
      "🧛", "🧜", "🧝", "🧞", "🧟", "💃", "🕺", "🕴️",
      "👯", "🧖", "🧗", "🤺", "🏇", "⛷️", "🏂", "🏌️",
      "🏄", "🚣", "🏊", "⛹️", "🏋️", "🚴", "🚵", "🤸",
      "🤼", "🤽", "🤾", "🤹", "🧘", "🛀", "🛌"
    ],
  },
  {
    name: "Animals",
    icon: "🐻",
    emojis: [
      "🐶", "🐱", "🐭", "🐹", "🐰", "🦊", "🐻", "🐼",
      "🐻‍❄️", "🐨", "🐯", "🦁", "🐮", "🐷", "🐸", "🐵",
      "🙈", "🙉", "🙊", "🐒", "🐔", "🐧", "🐦", "🐤",
      "🐣", "🐥", "🦆", "🦅", "🦉", "🦇", "🐺", "🐗",
      "🐴", "🦄", "🐝", "🪱", "🐛", "🦋", "🐌", "🐞",
      "🐜", "🪰", "🪲", "🪳", "🦟", "🦗", "🕷️", "🕸️",
      "🦂", "🐢", "🐍", "🦎", "🦖", "🦕", "🐙", "🦑",
      "🦐", "🦞", "🦀", "🐡", "🐠", "🐟", "🐬", "🐳",
      "🐋", "🦈", "🦭", "🐊", "🐅", "🐆", "🦓", "🦍",
      "🦧", "🦣", "🐘", "🦛", "🦏", "🐪", "🐫", "🦒",
      "🦘", "🦬", "🐃", "🐂", "🐄", "🐎", "🐖", "🐏",
      "🐑", "🦙", "🐐", "🦌", "🐕", "🐩", "🦮", "🐕‍🦺",
      "🐈", "🐈‍⬛", "🪽", "🪶", "🐓", "🦃", "🦤", "🦚",
      "🦜", "🦢", "🦩", "🕊️", "🐇", "🦝", "🦨", "🦡",
      "🦫", "🦦", "🦥", "🐁", "🐀", "🐿️", "🦔"
    ],
  },
  {
    name: "Food",
    icon: "🍕",
    emojis: [
      "🍏", "🍎", "🍐", "🍊", "🍋", "🍋‍🟩", "🍌", "🍉",
      "🍇", "🍓", "🫐", "🍈", "🍒", "🍑", "🥭", "🍍",
      "🥥", "🥝", "🍅", "🍆", "🥑", "🥦", "🥬", "🥒",
      "🌶️", "🫑", "🌽", "🥕", "🫒", "🧄", "🧅", "🥔",
      "🍠", "🫚", "🥐", "🥯", "🍞", "🥖", "🥨", "🧀",
      "🥚", "🍳", "🧈", "🥞", "🧇", "🥓", "🥩", "🍗",
      "🍖", "🦴", "🌭", "🍔", "🍟", "🍕", "🫓", "🥪",
      "🥙", "🧆", "🌮", "🌯", "🫔", "🥗", "🥘", "🫕",
      "🥫", "🍝", "🍜", "🍲", "🍛", "🍣", "🍱", "🥟",
      "🦪", "🍤", "🍙", "🍚", "🍘", "🍥", "🥠", "🥮",
      "🍢", "🍡", "🍧", "🍨", "🍦", "🥧", "🧁", "🍰",
      "🎂", "🍮", "🍭", "🍬", "🍫", "🍿", "🍩", "🍪",
      "🌰", "🥜", "🍯", "🥛", "🍼", "🫖", "☕", "🍵",
      "🧃", "🥤", "🧋", "🍶", "🍺", "🍻", "🥂", "🍷",
      "🥃", "🍸", "🍹", "🧉", "🍾", "🧊", "🥄", "🍴",
      "🍽️", "🥣", "🥡", "🥢", "🧂"
    ],
  },
  {
    name: "Travel",
    icon: "🚗",
    emojis: [
      "🚗", "🚕", "🚙", "🚌", "🚎", "🏎️", "🚓", "🚑",
      "🚒", "🚐", "🛻", "🚚", "🚛", "🚜", "🛵", "🏍️",
      "🛺", "🚲", "🛴", "🛹", "🛼", "🚏", "🛣️", "🛤️",
      "⛽", "🛞", "🚨", "🚥", "🚦", "🛑", "🚧", "⚓",
      "🛟", "⛵", "🛶", "🚤", "🛳️", "⛴️", "🛥️", "🚢",
      "✈️", "🛩️", "🛫", "🛬", "🪂", "💺", "🚁", "🚟",
      "🚠", "🚡", "🚀", "🛸", "🛰️", "🌍", "🌎", "🌏",
      "🌐", "🗺️", "🧭", "🏔️", "⛰️", "🌋", "🗻", "🏕️",
      "🏖️", "🏜️", "🏝️", "🏞️", "🏟️", "🏛️", "🏗️", "🧱",
      "🏘️", "🏚️", "🏠", "🏡", "🏢", "🏣", "🏤", "🏥",
      "🏦", "🏨", "🏩", "🏪", "🏫", "🏬", "🏭", "🏯",
      "🏰", "💒", "🗼", "🗽", "⛪", "🕌", "🛕", "🕍",
      "⛩️", "🕋", "⛲", "⛺", "🌁", "🌃", "🏙️", "🌄",
      "🌅", "🌆", "🌇", "🌉", "♨️", "🎠", "🛝", "🎡",
      "🎢", "💈", "🎪", "🗿"
    ],
  },
  {
    name: "Activities",
    icon: "⚽",
    emojis: [
      "⚽", "🏀", "🏈", "⚾", "🥎", "🎾", "🏐", "🏉",
      "🥏", "🎱", "🪀", "🏓", "🏸", "🏒", "🏑", "🥍",
      "🏏", "🪃", "🥅", "⛳", "🪁", "🏹", "🎣", "🤿",
      "🥊", "🥋", "🎽", "🛹", "🛼", "🛷", "⛸️", "🥌",
      "🎿", "⛷️", "🏂", "🪂", "🏋️", "🤼", "🤸", "⛹️",
      "🤺", "🤾", "🏌️", "🏇", "🧘", "🏄", "🏊", "🚴",
      "🚵", "🎯", "🪄", "🪅", "🎮", "🕹️", "🎲", "♟️",
      "🃏", "🀄", "🎴", "🎭", "🖼️", "🎨", "🧵", "🪡",
      "🧶", "🪢", "🎼", "🎵", "🎶", "🎤", "🎧", "📻",
      "🎷", "🪗", "🎸", "🎹", "🎺", "🎻", "🪕", "🥁",
      "🪘", "🪇", "🎬", "🎥", "📽️", "🎞️", "📺", "📹",
      "📸", "📷", "🎙️", "🎚️", "🎛️", "🎟️", "🎫", "🎗️",
      "🏆", "🥇", "🥈", "🥉", "🏅", "🎖️", "🏵️", "🎁",
      "🎀", "🎊", "🎉", "🎈", "🎂", "🎄", "🎃", "🎆",
      "🎇", "🧨", "✨", "🎐", "🎏", "🎑", "🧧", "🎎",
      "🎍", "🎋", "🎌", "🎓", "🎒"
    ],
  },
  {
    name: "Objects",
    icon: "💡",
    emojis: [
      "⌚", "📱", "📲", "💻", "⌨️", "🖥️", "🖨️", "🖱️",
      "🖲️", "🕹️", "💽", "💾", "💿", "📀", "📼", "📷",
      "📸", "📹", "🎥", "📞", "☎️", "📟", "📠", "🔋",
      "🪫", "🔌", "💡", "🔦", "🕯️", "🪔", "🧯", "🛢️",
      "💸", "💵", "💴", "💶", "💷", "🪙", "💰", "💳",
      "💎", "⚖️", "🪜", "🧰", "🪛", "🔧", "🔨", "⚒️",
      "🛠️", "⛏️", "🪚", "🔩", "⚙️", "🪤", "🧲", "🔫",
      "💣", "🧨", "🪓", "🔪", "🗡️", "⚔️", "🛡️", "🚬",
      "⚰️", "🪦", "⚱️", "🏺", "🔮", "📿", "🧿", "🪬",
      "💈", "⚗️", "🔭", "🔬", "🩻", "🩺", "💊", "💉",
      "🩹", "🩼", "🩻", "🚪", "🛏️", "🛋️", "🪑", "🚽",
      "🪠", "🚿", "🛁", "🪥", "🪒", "🧴", "🧷", "🧹",
      "🧺", "🧻", "🪣", "🧼", "🫧", "🪮", "🧽", "🧯",
      "🛒", "🚬", "🪞", "🪟", "🪆", "🧸", "🪅", "🪩",
      "🪭", "🪇", "🪈", "🪉", "📚", "📖", "📝", "✏️",
      "✒️", "🖋️", "🖊️", "🖌️", "🖍️", "📁", "📂", "🗂️",
      "📅", "📆", "🗒️", "🗓️", "📇", "📈", "📉", "📊",
      "📋", "📌", "📍", "📎", "🖇️", "📏", "📐", "✂️",
      "🗃️", "🗄️", "🗑️", "🔒", "🔓", "🔏", "🔐", "🔑",
      "🗝️", "🔨", "🪜", "🧾", "📦", "📫", "📪", "📬",
      "📭", "📮", "✉️", "📧", "📨", "📩", "📤", "📥",
      "📯", "📜", "📃", "📄", "📑", "🧮", "🔖", "🏷️"
    ],
  },
  {
    name: "Symbols",
    icon: "❤️",
    emojis: [
      "❤️", "🧡", "💛", "💚", "💙", "💜", "🖤", "🩶",
      "🤍", "🤎", "🩷", "🩵", "💔", "❤️‍🔥", "❤️‍🩹", "❣️",
      "💕", "💞", "💓", "💗", "💖", "💘", "💝", "💟",
      "☮️", "✝️", "☪️", "🕉️", "☸️", "✡️", "🔯", "🕎",
      "☯️", "☦️", "🛐", "⛎", "♈", "♉", "♊", "♋",
      "♌", "♍", "♎", "♏", "♐", "♑", "♒", "♓",
      "🆔", "⚛️", "🉑", "☢️", "☣️", "📴", "📳", "🈶",
      "🈚", "🈸", "🈺", "🈷️", "✴️", "🆚", "💮", "🉐",
      "㊙️", "㊗️", "🈴", "🈵", "🈹", "🈲", "🅰️", "🅱️",
      "🆎", "🆑", "🅾️", "🆘", "❌", "⭕", "🛑", "⛔",
      "📛", "🚫", "💯", "💢", "♨️", "🚷", "🚯", "🚳",
      "🚱", "🔞", "📵", "🚭", "❗", "❕", "❓", "❔",
      "‼️", "⁉️", "🔅", "🔆", "〽️", "⚠️", "🚸", "🔱",
      "⚜️", "🔰", "♻️", "✅", "🈯", "💹", "❇️", "✳️",
      "❎", "🌐", "💠", "Ⓜ️", "🌀", "💤", "🏧", "🚾",
      "♿", "🅿️", "🈳", "🈂️", "🛂", "🛃", "🛄", "🛅",
      "🔴", "🟠", "🟡", "🟢", "🔵", "🟣", "⚫", "⚪",
      "🟤", "🔺", "🔻", "🔸", "🔹", "🔶", "🔷", "🔳",
      "🔲", "▪️", "▫️", "◾", "◽", "◼️", "◻️", "⬛",
      "⬜", "⭐", "🌟", "✨", "⚡", "🔥", "💥", "☀️",
      "🌙", "☁️", "🌈", "☔", "❄️", "☃️", "⛄", "🌊",
      "🎵", "🎶", "➕", "➖", "➗", "✖️", "♾️", "💲",
      "©️", "®️", "™️", "🔝", "🔚", "🔙", "🔛", "🔜",
      "🔃", "🔄", "🔁", "🔂", "▶️", "⏩", "⏭️", "⏯️",
      "◀️", "⏪", "⏮️", "🔼", "⏫", "🔽", "⏬", "⏸️",
      "⏹️", "⏺️", "⏏️", "🎦", "🔀", "🔇", "🔈", "🔉",
      "🔊", "🔔", "🔕", "📣", "📢", "💬", "💭", "🗯️"
    ],
  },
];

const EMOJI_KEYWORDS = {
  "😀": "happy smile cheerful",
  "😃": "happy smile cheerful",
  "😄": "happy smile laugh",
  "😁": "happy grin smile",
  "😆": "laugh funny happy",
  "😅": "nervous laugh sweat",
  "🤣": "rolling laugh funny lol",
  "😂": "laugh crying funny lol",
  "🙂": "smile happy",
  "🙃": "upside down silly",
  "😉": "wink flirty",
  "😊": "smile happy blush",
  "🥰": "love affection hearts",
  "😍": "love heart eyes crush",
  "🤩": "excited star wow",
  "😘": "kiss love",
  "🥲": "smile tears emotional",
  "😭": "cry crying sad tears",
  "😢": "sad cry tears",
  "🥺": "please pleading cute",
  "🥹": "touched emotional tears",
  "😡": "angry mad furious",
  "😠": "angry mad",
  "🤬": "angry swear rage",
  "😴": "sleep sleepy tired",
  "🥱": "yawn bored tired",
  "😪": "sleepy tired",
  "🤔": "thinking question curious",
  "🧐": "thinking curious inspect",
  "😎": "cool sunglasses confident",
  "🤓": "nerd smart glasses",
  "🥳": "party birthday celebration",
  "🎉": "party celebration congratulations",
  "🎊": "party celebration",
  "🤗": "hug affection care",
  "🫂": "hug embrace",
  "🙏": "thanks please prayer namaste",
  "👍": "good yes agree like approval",
  "👎": "bad no dislike",
  "👏": "clap applause well done",
  "🙌": "celebrate hooray hands",
  "❤️": "love heart red affection",
  "💕": "love hearts affection",
  "💞": "love hearts romance",
  "💓": "heartbeat love heart",
  "💗": "pink heart love",
  "💖": "sparkling heart love",
  "💘": "arrow heart love cupid",
  "💝": "gift heart love",
  "💔": "broken heart heartbreak sad",
  "❤️‍🩹": "healing heart recovery",
  "🔥": "fire hot awesome cool trending",
  "✨": "sparkle shiny magic",
  "⭐": "star favorite rating",
  "🌟": "star shine sparkle",
  "💯": "perfect hundred score full marks",
  "💀": "dead skull funny",
  "🤡": "clown funny silly",
  "👻": "ghost spooky halloween",
  "🐶": "dog puppy pet animal",
  "🐱": "cat kitten pet animal",
  "🐰": "rabbit bunny cute animal",
  "🐻": "bear animal cute",
  "🦊": "fox animal",
  "🍕": "pizza food",
  "🍔": "burger food hamburger",
  "🍟": "fries chips food",
  "🌮": "taco food",
  "☕": "coffee tea drink",
  "🍵": "tea drink",
  "🧋": "bubble tea boba drink",
  "⚽": "football soccer sport game",
  "🏀": "basketball sport game",
  "🎾": "tennis sport",
  "🏏": "cricket sport game",
  "🚗": "car vehicle transport",
  "✈️": "airplane flight travel",
  "🚀": "rocket space travel",
  "🏍️": "bike motorcycle vehicle",
  "🎂": "cake birthday celebration",
  "🧁": "cupcake dessert sweet",
  "🍰": "cake dessert sweet",
  "💪": "strong muscle power gym",
  "🤝": "handshake deal agreement",
  "👋": "hello bye hi wave",
  "💐": "flowers bouquet gift",
  "🌹": "rose flower love",
  "🌈": "rainbow colorful",
  "☀️": "sun sunny weather",
  "🌧️": "rain rainy weather",
  "❄️": "snow cold winter",
  "💡": "idea light bulb",
  "📱": "phone mobile smartphone",
  "💻": "laptop computer technology",
  "📷": "camera photo picture",
  "🎁": "gift present birthday",
  "🎈": "balloon party celebration",
  "🏆": "trophy winner award",
  "🥇": "gold medal first winner",
  "💰": "money cash rich",
  "💸": "money flying cash",
  "📚": "books study reading",
  "✏️": "pencil write writing",
  "📌": "pin location",
  "🔔": "bell notification",
  "🔕": "mute silent notifications",
};

const EmojiPicker = ({ onSelect, onClose }) => {
  const [activeCategory, setActiveCategory] = useState("Smileys");
  const [search, setSearch] = useState("");
  const [recentEmojis, setRecentEmojis] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("chatRecentEmojis") || "[]");
    } catch {
      return [];
    }
  });

  // Close picker with Escape key
  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === "Escape") {
        onClose?.();
      }
    };

    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("keydown", handleEscape);
    };
  }, [onClose]);

  // All emojis with category information
  const allEmojis = useMemo(
    () =>
      EMOJI_CATEGORIES.flatMap((category) =>
        category.emojis.map((emoji) => ({
          emoji,
          category: category.name,
        })),
      ),
    [],
  );

  // Search emojis by emoji, category or keyword
  const searchedEmojis = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    if (!normalizedSearch) return [];

    return allEmojis.filter(({ emoji, category }) => {
      const keywords = (EMOJI_KEYWORDS[emoji] || "").toLowerCase();

      return (
        emoji.includes(normalizedSearch) ||
        category.toLowerCase().includes(normalizedSearch) ||
        keywords.split(/\s+/).some((word) =>
          word.includes(normalizedSearch),
        )
      );
    });
  }, [search, allEmojis]);

  // Select emoji
  const handleEmojiClick = (emoji) => {
    const updatedRecent = [
      emoji,
      ...recentEmojis.filter((item) => item !== emoji),
    ].slice(0, 24);

    setRecentEmojis(updatedRecent);

    try {
      localStorage.setItem(
        "chatRecentEmojis",
        JSON.stringify(updatedRecent),
      );
    } catch (error) {
      console.warn("Unable to save recent emojis:", error);
    }

    onSelect?.(emoji);
  };

  const currentCategory = EMOJI_CATEGORIES.find(
    (category) => category.name === activeCategory,
  );

  const visibleEmojis = search.trim()
  ? [...new Set(searchedEmojis.map((item) => item.emoji))]
  : activeCategory === "Recent"
    ? recentEmojis
    : currentCategory?.emojis || [];

  return (
    <div
  className="emoji-picker-container"
  onClick={(event) => event.stopPropagation()}
  onWheel={(event) => event.stopPropagation()}
>
      {/* Header */}
      <div className="emoji-picker-header">
        <div className="emoji-picker-heading">
          <h3>Emoji</h3>
          <span>Express yourself</span>
        </div>

        <button
          type="button"
          className="emoji-picker-close"
          onClick={onClose}
          aria-label="Close emoji picker"
          title="Close"
        >
          ×
        </button>
      </div>

      {/* Search */}
      <div className="emoji-search-wrapper">
        <span className="emoji-search-icon">⌕</span>

        <input
          type="text"
          className="emoji-search-input"
          placeholder="Search emojis..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          aria-label="Search emojis"
        />

        {search && (
          <button
            type="button"
            className="emoji-search-clear"
            onClick={() => setSearch("")}
            aria-label="Clear search"
          >
            ×
          </button>
        )}
      </div>

      {/* Categories */}
      {!search.trim() && (
        <div className="emoji-category-tabs">
          {recentEmojis.length > 0 && (
            <button
              type="button"
              className="emoji-category-button"
              title="Recently used"
              onClick={() => setActiveCategory("Recent")}
            >
              🕘
            </button>
          )}

          {EMOJI_CATEGORIES.map((category) => (
            <button
              type="button"
              key={category.name}
              className={`emoji-category-button ${
                activeCategory === category.name ? "active" : ""
              }`}
              title={category.name}
              onClick={() => setActiveCategory(category.name)}
            >
              {category.icon}
            </button>
          ))}
        </div>
      )}

      {/* Emoji List */}
      <div className="emoji-picker-content">
        <div className="emoji-section-title">
          {search.trim()
            ? `Search results (${visibleEmojis.length})`
            : activeCategory === "Recent"
              ? "Recently used"
              : activeCategory}
        </div>

        {visibleEmojis.length > 0 ? (
          <div className="emoji-grid">
            {visibleEmojis.map((emoji, index) => (
              <button
                type="button"
                key={`${emoji}-${index}`}
                className="emoji-item"
                title={emoji}
                onClick={() => handleEmojiClick(emoji)}
              >
                {emoji}
              </button>
            ))}
          </div>
        ) : (
          <div className="emoji-empty-state">
            <span>🔍</span>
            <p>
              {search.trim()
                ? "No emojis found"
                : "No recently used emojis"}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default EmojiPicker;
