export const BOSSES = {
  11: {
    id: "lizard",
    name: "Miniboss Lizard",
    reward: "sword",
    requirements: [
      { level: 1, count: 2 },
      { level: 2, count: 1 },
      { level: 3, count: 1 },
      { level: 4, topic: "CSS", count: 1 }
    ]
  },
  18: {
    id: "wille",
    name: "Miniboss Wille",
    reward: "shield",
    requirements: [
      { level: 1, count: 2 },
      { level: 2, count: 1 },
      { level: 3, count: 1 },
      { level: 4, topic: "Bootstrap", count: 1 }
    ]
  },
  29: {
    id: "colosum",
    name: "Boss Cuối COLOSUM",
    reward: "key",
    requirements: [
      { level: 1, count: 3 },
      { level: 2, count: 2 },
      { level: 3, count: 2 },
      { level: 4, count: 2 },
      { level: 5, count: 1 }
    ],
    weakenedRequirements: [
      { level: 2, count: 1 },
      { level: 3, count: 1 },
      { level: 4, count: 2 },
      { level: 5, count: 1 }
    ]
  }
};

export const STORY_TEXT = `Từ lâu, vương quốc Pixelia được bảo vệ bởi Chiếc Chìa Khóa Vàng của tri thức Web.
Một ngày, COLOSUM chiếm lấy đấu trường trung tâm và khóa nhốt chứng nhận tốt nghiệp trong lồng giam cổ.
Bạn là học viên cuối cùng còn giữ được ngọn lửa học tập.
Hãy vượt qua HTML, CSS, JavaScript và Bootstrap, đánh bại các miniboss, thu thập vật phẩm và mở lại con đường đến khóa học hoàn chỉnh.`;

export const ITEM_NAMES = {
  sword: "Rusted Sword",
  shield: "Ancient Shield",
  key: "Golden Key"
};
