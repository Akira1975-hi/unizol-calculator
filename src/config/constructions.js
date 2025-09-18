// Типы конструкций и какие методы Юнизола для них допустимы.
// cIdx: 0=стена, 1=кровля, 2=чердак (можешь переименовать label под себя)

export const CONSTRUCTIONS = [
  { cIdx: 0, label: "Стена",   allowedMethodKeys: ["dryBlow", "wetSpray"] },
  { cIdx: 1, label: "Кровля",  allowedMethodKeys: ["dryBlow", "wetSpray"] },
  { cIdx: 2, label: "Чердак",  allowedMethodKeys: ["dryLoose", "wetSpray"] },
];


