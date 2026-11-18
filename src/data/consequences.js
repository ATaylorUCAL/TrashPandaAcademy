// [file, manager line, item centre-x %, surface the item rests on (its bottom edge) %, item height %] — % of the scene art.
const scenes=[
 ['Compost/Consequence_01_Worm_Restaurant_Empty_Plate.png','Table four ordered lunch, Rocco. This is not on the menu.',48.5,73,30],
 ['Compost/Consequence_02_Rejected_Delivery_Empty_Tray.png','Your delivery has been returned. The worms left a one-star review.',52,70,30],
 ['Compost/Consequence_03_Emergency_Inspection_Empty_Mat.png','You have made paperwork for a worm. A WORM, Rocco.',48,74,30],
 ['Recycling/Consequence_04_Conveyor_Traffic_Jam_Empty_Platform.png','The recycling crew has stopped to sort this out. You owe the cans an apology.',49.5,75,30],
 ['Recycling/Consequence_05_Contamination_Scanner_Empty_Platform.png','The scanner has questions. I have questions. That is a lot of questions.',47,80,32],
 ['Recycling/Consequence_06_Cleanup_Crew_Empty_Mat.png','We were sorting recycling. Now we are cleaning up lunch.',49,76,30],
 ['Garbage/Consequence_07_Missed_Opportunity_Empty_Platform.png','That could have had another job! You sent it into early retirement.',44.5,67,28],
 ['Garbage/Consequence_08_Composts_Missing_Delivery_Empty_Cargo.png','Compost called. You sent their lunch to the landfill.',67.5,53,27],
 ['Garbage/Consequence_09_Automated_Interception_Empty_Tray.png','I checked the delivery, Rocco. We need to talk.',52,46,22],
];
// Explicit item-to-scene assignments keep the joke relevant to the mistake.
const compost={bottle:1,can:0,cup:1,cardboard:1,paper:1,yogurt:0,bag:1,jar:2,wrapper:0,sponge:2,floss:2,tablet:2};
export function consequenceFor(q,chosen){
 let n=chosen==='green'?(compost[q.id]??2):chosen==='blue'?(q.bin==='green'?5:q.id==='floss'?3:4):q.bin==='green'?7:q.bin==='dropoff'?8:6;
 const [file,joke,x,y,width]=scenes[n];
 return {file:file.split('/').at(-1),joke:q.boss?'Rocco. It has a charging port. The worms cannot help you.':chosen==='dropoff'?'This one does not need a special trip. Let’s find its cart.':joke,x,y,width,manager:n===2||n===4?'Manager_02_Panicked_Hold_Up.png':'Manager_01_The_Look.png'};
}
export const consequenceScenes=scenes;
