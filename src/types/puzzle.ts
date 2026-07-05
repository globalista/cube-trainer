export type Face = 'U' | 'D' | 'F' | 'B' | 'L' | 'R'

export type Color = 'white' | 'yellow' | 'green' | 'blue' | 'red' | 'orange' | 'gray'

/** Standard speedcubing orientation: white down, yellow up */
export const FACE_COLORS: Record<Face, Color> = {
  U: 'yellow',
  D: 'white',
  F: 'green',
  B: 'blue',
  L: 'orange',
  R: 'red',
}

export const COLOR_HEX: Record<Color, string> = {
  white: '#ffffff',
  yellow: '#ffd500',
  green: '#009b48',
  blue: '#0046ad',
  red: '#b71234',
  orange: '#ff5800',
  gray: '#888888',
}

export type PuzzleType = '2x2' | '3x3' | 'megaminx'
