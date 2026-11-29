import React from 'react';
export function ContainerCube({x = 0, y = 0, size = 70}: {x?: number; y?: number; size?: number}) {
  return (
    <svg x={x} y={y} width={size} height={size} viewBox="0 0 80 80">
      <path d="M40 4L73 22 40 41 7 22Z" stroke="#e4f2ff" fill="#647f99" />
      <path d="M7 22L40 41V76L7 58Z" stroke="#93afca" fill="#28394a" />
      <path d="M40 41L73 22V58L40 76Z" stroke="#c1d4e8" fill="#344d68" />
      <path d="M24 32L40 23 56 32 40 42Z" fill="#d4e5f7" opacity=".62" />
    </svg>
  );
}
