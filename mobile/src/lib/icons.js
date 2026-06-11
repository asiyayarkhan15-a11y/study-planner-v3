// src/lib/icons.js — line icon system (v3)
import React from 'react';
import Svg, { Path, Circle, Rect, Line } from 'react-native-svg';

function Icon({ children, size = 22, color = '#F4EFE6', strokeWidth = 1.5 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke={color} strokeWidth={strokeWidth}
      strokeLinecap="round" strokeLinejoin="round">
      {children}
    </Svg>
  );
}

export const IconCheck = (p) => <Icon {...p}><Path d="M5 12l4 4 10-10" /></Icon>;
export const IconCheckSquare = (p) => <Icon {...p}>
  <Path d="M9 11l3 3L22 4" />
  <Path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
</Icon>;
export const IconBook = (p) => <Icon {...p}>
  <Path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
  <Path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
</Icon>;
export const IconTimer = (p) => <Icon {...p}>
  <Circle cx="12" cy="13" r="8" />
  <Path d="M12 9v4l2 2" />
  <Path d="M5 3 2 6" />
  <Path d="m22 6-3-3" />
</Icon>;
export const IconChart = (p) => <Icon {...p}>
  <Path d="M3 3v18h18" />
  <Path d="m19 9-5 5-4-4-3 3" />
</Icon>;
export const IconPlus = (p) => <Icon {...p}>
  <Path d="M12 5v14M5 12h14" />
</Icon>;
export const IconSearch = (p) => <Icon {...p}>
  <Circle cx="11" cy="11" r="7" />
  <Path d="m20 20-3.5-3.5" />
</Icon>;
export const IconCalendar = (p) => <Icon {...p}>
  <Rect x="3" y="4" width="18" height="18" rx="2" />
  <Path d="M16 2v4M8 2v4M3 10h18" />
</Icon>;
export const IconFlame = (p) => <Icon {...p}>
  <Path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" />
</Icon>;
export const IconUser = (p) => <Icon {...p}>
  <Path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
  <Circle cx="12" cy="7" r="4" />
</Icon>;
export const IconChevronRight = (p) => <Icon {...p}><Path d="m9 18 6-6-6-6" /></Icon>;
export const IconChevronLeft = (p) => <Icon {...p}><Path d="m15 18-6-6 6-6" /></Icon>;
export const IconChevronDown = (p) => <Icon {...p}><Path d="m6 9 6 6 6-6" /></Icon>;
export const IconClock = (p) => <Icon {...p}>
  <Circle cx="12" cy="12" r="9" />
  <Path d="M12 7v5l3 3" />
</Icon>;
export const IconBell = (p) => <Icon {...p}>
  <Path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
  <Path d="M13.73 21a2 2 0 0 1-3.46 0" />
</Icon>;
export const IconPlay = (p) => <Icon {...p}><Path d="M8 5v14l11-7z" fill={p.color || '#F4EFE6'} /></Icon>;
export const IconPause = (p) => <Icon {...p}>
  <Rect x="6" y="4" width="4" height="16" rx="1" fill={p.color || '#F4EFE6'} stroke="none" />
  <Rect x="14" y="4" width="4" height="16" rx="1" fill={p.color || '#F4EFE6'} stroke="none" />
</Icon>;
export const IconReset = (p) => <Icon {...p}>
  <Path d="M1 4v6h6" />
  <Path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" />
</Icon>;
export const IconTrash = (p) => <Icon {...p}>
  <Path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
</Icon>;
export const IconEdit = (p) => <Icon {...p}>
  <Path d="M12 20h9" />
  <Path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4z" />
</Icon>;
export const IconInfo = (p) => <Icon {...p}>
  <Circle cx="12" cy="12" r="10" />
  <Path d="M12 16v-4M12 8h.01" />
</Icon>;
export const IconLogOut = (p) => <Icon {...p}>
  <Path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
  <Path d="m16 17 5-5-5-5M21 12H9" />
</Icon>;
export const IconMail = (p) => <Icon {...p}>
  <Path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
  <Path d="m22 6-10 7L2 6" />
</Icon>;
export const IconEye = (p) => <Icon {...p}>
  <Path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
  <Circle cx="12" cy="12" r="3" />
</Icon>;
export const IconEyeOff = (p) => <Icon {...p}>
  <Path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
  <Line x1="1" y1="1" x2="23" y2="23" />
</Icon>;
export const IconNote = (p) => <Icon {...p}>
  <Path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
  <Path d="M14 2v6h6M16 13H8M16 17H8M10 9H8" />
</Icon>;
export const IconGrid = (p) => <Icon {...p}>
  <Rect x="3" y="3" width="7" height="7" />
  <Rect x="14" y="3" width="7" height="7" />
  <Rect x="14" y="14" width="7" height="7" />
  <Rect x="3" y="14" width="7" height="7" />
</Icon>;
export const IconCloud = (p) => <Icon {...p}>
  <Path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z" />
</Icon>;
export const IconLink = (p) => <Icon {...p}>
  <Path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
  <Path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
</Icon>;
export const IconStar = (p) => <Icon {...p}>
  <Path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" fill={p.filled ? (p.color || '#F4EFE6') : 'none'} />
</Icon>;
export const IconCloudOff = (p) => <Icon {...p}>
  <Path d="M22.61 16.95A5 5 0 0 0 18 10h-1.26a8 8 0 0 0-7.05-6M5 5a8 8 0 0 0 4 15h9a5 5 0 0 0 1.7-.3" />
  <Line x1="1" y1="1" x2="23" y2="23" />
</Icon>;
export const IconWind = (p) => <Icon {...p}>
  <Path d="M9.59 4.59A2 2 0 1 1 11 8H2m10.59 11.41A2 2 0 1 0 14 16H2m15.73-8.27A2.5 2.5 0 1 1 19.5 12H2" />
</Icon>;
export const IconCoffee = (p) => <Icon {...p}>
  <Path d="M18 8h1a4 4 0 0 1 0 8h-1" />
  <Path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4z" />
  <Path d="M6 1v3M10 1v3M14 1v3" />
</Icon>;
export const IconMusic = (p) => <Icon {...p}>
  <Path d="M9 18V5l12-2v13" />
  <Circle cx="6" cy="18" r="3" />
  <Circle cx="18" cy="16" r="3" />
</Icon>;
export const IconLeaf = (p) => <Icon {...p}>
  <Path d="M6 2L3 6v14c0 1.1.9 2 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
  <Line x1="3" y1="6" x2="21" y2="6" />
</Icon>;
export const IconHome = (p) => <Icon {...p}>
  <Path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
  <Path d="M9 22V12h6v10" />
</Icon>;
export const IconLibrary = (p) => <Icon {...p}>
  <Path d="M3 3v18M8 3v18M13 8h8M13 12h8M13 16h8" />
</Icon>;
export const IconSettings = (p) => <Icon {...p}>
  <Circle cx="12" cy="12" r="3" />
  <Path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
</Icon>;
export const IconArrowUp = (p) => <Icon {...p}>
  <Path d="m5 12 7-7 7 7M12 19V5" />
</Icon>;
export const IconArrowDown = (p) => <Icon {...p}>
  <Path d="M12 5v14m-7-7 7 7 7-7" />
</Icon>;
export const IconX = (p) => <Icon {...p}>
  <Path d="M18 6 6 18M6 6l12 12" />
</Icon>;
export const IconVolume = (p) => <Icon {...p}>
  <Path d="M11 5 6 9H2v6h4l5 4z" />
  <Path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
</Icon>;
export const IconVolumeOff = (p) => <Icon {...p}>
  <Path d="M11 5 6 9H2v6h4l5 4z" />
  <Line x1="23" y1="9" x2="17" y2="15" />
  <Line x1="17" y1="9" x2="23" y2="15" />
</Icon>;
