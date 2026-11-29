const joystick = document.getElementById("joystick");
const stick = document.getElementById("stick");

let mobileInput = {
    x: 0,
    y: 0,
    jump: false,
    attack: false,
    run: false
};

let joystickActive = false;

joystick.addEventListener("pointerdown", (e) => {
    joystickActive = true;
    joystick.setPointerCapture(e.pointerId);
    moveJoystick(e);
});

joystick.addEventListener("pointermove", (e) => {
    if (joystickActive) moveJoystick(e);
});

function moveJoystick(e) {
    const rect = joystick.getBoundingClientRect();

    let x = e.clientX - (rect.left + rect.width / 2);
    let y = e.clientY - (rect.top + rect.height / 2);

    const maxDistance = 35;
    const distance = Math.sqrt(x*x + y*y);

    if (distance > maxDistance) {
        x = x / distance * maxDistance;
        y = y / distance * maxDistance;
    }

    stick.style.transform = `translate(${x}px, ${y}px)`;

    mobileInput.x = x / maxDistance;
    mobileInput.y = y / maxDistance;
}

joystick.addEventListener("pointerup", resetJoystick);
joystick.addEventListener("pointercancel", resetJoystick);

function resetJoystick() {
    joystickActive = false;
    stick.style.transform = "translate(0px, 0px)";
    mobileInput.x = 0;
    mobileInput.y = 0;
}

function setupButton(id, property) {
    const button = document.getElementById(id);

    button.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        mobileInput[property] = true;
    });

    button.addEventListener("pointerup", () => {
        mobileInput[property] = false;
    });

    button.addEventListener("pointercancel", () => {
        mobileInput[property] = false;
    });

    button.addEventListener("lostpointercapture", () => {
        mobileInput[property] = false;
    });
}

setupButton("jumpBtn", "jump");
setupButton("attackBtn", "attack");
setupButton("runBtn", "run");