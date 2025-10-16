export type ChoiceInput = { label:'A'|'B'|'C'|'D'; text:string; isCorrect:boolean };
export type QuestionInput = {
  slug:string; subjectKey:'law'|'physchem'|'property_fire';
  stem:string; explanation?:string; difficulty?:number; tags?:string[];
  choices: ChoiceInput[];
};
