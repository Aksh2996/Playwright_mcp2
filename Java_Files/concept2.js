const fruits=["apple","mango","orange","cherry","banana"];

const fruitpop= fruits.pop();

console.log(fruitpop)
console.log(fruits)

const fruitpush= fruits.push("grapes");

console.log(fruitpush)
console.log(fruits)

const fruitunshift= fruits.unshift("strawberry");

console.log(fruitunshift)
console.log(fruits)

const fruitshift= fruits.shift();

console.log(fruitshift)
console.log(fruits)

const fruitsplice= fruits.splice(2,1)
console.log(fruitsplice)
console.log(fruits)

fruits.forEach((fruit,index)=>{
    console.log(index,fruit)
})

