
import React from "react";
import "./Loader.css";

const Loader = ({ 
  width = "100%", 
  height = "20px", 
  borderRadius = "8px",
  count = 1
}) => {
  return (
    <>
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="skeleton"
          style={{
            width,
            height,
            borderRadius,
          }}
        />
      ))}
    </>
  );
};

export default Loader;
