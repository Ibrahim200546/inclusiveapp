import { describe, expect, it } from "vitest";
import { nextLetters as next } from "../features/practice/train/menu";
describe('eight voice circles refreshed on reopening', () => {
  it('always presents eight unique supported vowels', () => {
    let previous:string[]=[];
    for(let i=0;i<20;i++){ previous=next(previous); expect(previous).toHaveLength(8); expect(new Set(previous).size).toBe(8); expect(previous.every(letter=>[...'АӘОӨҰҮЫІУ'].includes(letter))).toBe(true); }
  });
  it('includes every letter absent from the preceding menu before reusing others', () => {
    const previous=['А','Ә','О','Ө','Ұ','Ү','Ы','І'];
    const result=next(previous,()=>0.3);
    expect(result).toContain('У');
    for(const letter of ['П','Б','Т','К']) expect(result).not.toContain(letter);
    expect(new Set(result).size).toBe(8);
  });
});
