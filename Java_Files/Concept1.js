
const person={
    a:"Akshay",
    b:1,
    c:function(){
        console.log("Hello"+" "+this.a);
    }
}

console.log(person.a)
console.log(person.b)
person.c()