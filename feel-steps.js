// Feedback only: these steps never change rewards, fighting strength or durability.
export const chainFeelTier = n => n>=35?3:n>=20?2:n>=8?1:0;
export const toyFeelTier = n => n>=9?3:n>=6?2:n>=3?1:0;
export const chainTones = [[],[494,659],[523,659,784],[587,784,988]];
export const toyTones = [[],[698,880],[784,988,1175],[880,1109,1397]];
