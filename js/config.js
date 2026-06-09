export const gameConfig = {
    maxVelocityY: 5.2,
    maxVelocityX: 2.5,

    gravity: 0.08,
    inertion: 0.07,

    platformWidth: 22 * 3,
    platformHeight: 9 * 3,

    containerHeight: 800,
    containerWidth: 400,

    skinList: [
        'sprite--orange-cat',
        'sprite--gray-cat',
        'sprite--white-cat',
        'sprite--black-cat'
    ],

    objectTypeList: [
        { 
            name: "default-platform", 
            chance: 0.5,
            canProgress: true,
            width: 22 * 3,
            height: 9 * 3,
        },
        { 
            name: "moving-platform", 
            chance: 0.2,
            canProgress: true,
            width: 22 * 3,
            height: 9 * 3,
        },
        { 
            name: "crashed-platform", 
            chance: 0.23,
            canProgress: false,
            width: 22 * 3,
            height: 9 * 3,
        },
        {
            name: "monster1",
            chance: 0.07,
            canProgress: false,
            width: 42 * 3,
            height: 48 * 3,
        }

    ]
}