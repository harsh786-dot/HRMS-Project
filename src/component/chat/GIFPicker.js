
import React, { useMemo, useState } from "react";
import { Search, X, TrendingUp } from "lucide-react";
import "./GIFPicker.css";

const GIF_LIST = [
  { id: 1, name: "Happy", category: "Happy", src: "/gifs/sing.gif", keywords: "smile cheerful excited" },
  { id: 2, name: "Laughing", category: "Funny", src: "/gifs/rain.gif", keywords: "lol comedy funny laugh" },
  { id: 3, name: "Love", category: "Love", src: "/gifs/ilove.gif", keywords: "heart romantic affection" },
  { id: 4, name: "Sad", category: "Sad", src: "/gifs/sad.gif", keywords: "cry tears upset" },
  { id: 5, name: "Angry", category: "Mood", src: "/gifs/ok.gif", keywords: "mad frustrated annoyed" },
  { id: 6, name: "Dance", category: "Funny", src: "/gifs/dance.gif", keywords: "party music celebration" },
  { id: 7, name: "Thumbs Up", category: "Reactions", src: "/gifs/thumbs.gif", keywords: "like yes agree good" },
  { id: 8, name: "Hug", category: "Love", src: "/gifs/hug.gif", keywords: "cuddle care support" },
  { id: 9, name: "Cat", category: "Funny", src: "/gifs/mouse.gif", keywords: "animal pet cute" },
];

const CATEGORIES = [
  "All",
  "Trending",
  "Happy",
  "Funny",
  "Love",
  "Sad",
  "Mood",
  "Reactions",
];

const TRENDING_GIF_IDS = [6, 2, 1, 7];

const GIFPicker = ({ onSelect, onClose }) => {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");

  const filteredGIFs = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return GIF_LIST.filter((gif) => {
      const matchesSearch =
        !normalizedSearch ||
        `${gif.name} ${gif.category} ${gif.keywords}`
          .toLowerCase()
          .includes(normalizedSearch);

      const matchesCategory =
        activeCategory === "All" ||
        (activeCategory === "Trending"
          ? TRENDING_GIF_IDS.includes(gif.id)
          : gif.category === activeCategory);

      return matchesSearch && matchesCategory;
    });
  }, [search, activeCategory]);

  return (
    <div className="gif-picker">
      <div className="gif-picker-header">
        <div className="gif-picker-title">
          <h3>GIFs</h3>
          <span>Find the perfect reaction</span>
        </div>

        <button
          type="button"
          className="gif-picker-close"
          onClick={onClose}
          title="Close"
        >
          <X size={19} />
        </button>
      </div>

      <div className="gif-picker-search-wrapper">
        <Search size={18} />

        <input
          type="text"
          className="gif-picker-search"
          placeholder="Search GIFs..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        {search && (
          <button
            type="button"
            className="gif-search-clear"
            onClick={() => setSearch("")}
            title="Clear search"
          >
            <X size={15} />
          </button>
        )}
      </div>

      <div className="gif-picker-categories">
        {CATEGORIES.map((category) => (
          <button
            type="button"
            key={category}
            className={activeCategory === category ? "active" : ""}
            onClick={() => setActiveCategory(category)}
          >
            {category === "Trending" && <TrendingUp size={13} />}
            {category}
          </button>
        ))}
      </div>

      <div className="gif-picker-section-title">
        <span>
          {activeCategory === "All" ? "Explore GIFs" : activeCategory}
        </span>
        <small>{filteredGIFs.length} GIFs</small>
      </div>

      <div className="gif-picker-grid">
        {filteredGIFs.map((gif) => (
          <button
            type="button"
            className="gif-picker-item"
            key={gif.id}
            onClick={() => onSelect(gif)}
            title={gif.name}
          >
            <img src={gif.src} alt={gif.name} loading="lazy" />
            <span className="gif-item-name">{gif.name}</span>
          </button>
        ))}
      </div>

      {filteredGIFs.length === 0 && (
        <div className="gif-picker-empty">
          <Search size={25} />
          <p>No GIFs found</p>
          <span>Try another keyword</span>
        </div>
      )}

      <div className="gif-picker-footer">
        <span>GIF</span>
        <small>Powered by your GIF collection</small>
      </div>
    </div>
  );
};

export default GIFPicker;
