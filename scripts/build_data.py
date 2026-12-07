# -*- coding: utf-8 -*-
"""Biên dịch và kiểm định dữ liệu Album Kỷ Niệm 10 Năm · 80 Địa Điểm (2016–2026)."""

import json
import sys
from pathlib import Path

from destinations_part1 import DESTINATIONS_PART_1
from destinations_part2 import DESTINATIONS_PART_2

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")

ROOT_DIR = Path(__file__).resolve().parent.parent

CHAPTERS = [
    {
        "yearIndex": 1,
        "yearLabel": "Năm 1 (2016–2017)",
        "title": "Khởi Đầu Dịu Dàng",
        "subtitle": "Việt Nam & Lân Cận",
        "stageVi": "giai đoạn Năm 1 trẻ trung, ánh mắt rạng rỡ và tràn đầy hào hứng tuổi đôi mươi",
        "stageEn": "Year 1 youthful stage, bright-eyed energy and spontaneous twenty-something warmth",
        "color": "#B87D4B",
    },
    {
        "yearIndex": 2,
        "yearLabel": "Năm 2 (2017–2018)",
        "title": "Rực Rỡ Nhiệt Đới",
        "subtitle": "Đông Nam Á",
        "stageVi": "giai đoạn Năm 2 năng động, tự do khám phá và ngập tràn tiếng cười mùa hè",
        "stageEn": "Year 2 spirited stage, carefree tropical exploration and sunlit laughter",
        "color": "#2E7D8C",
    },
    {
        "yearIndex": 3,
        "yearLabel": "Năm 3 (2018–2019)",
        "title": "Dấu Ấn Bốn Mùa",
        "subtitle": "Nhật Bản, Hàn Quốc & Đài Loan",
        "stageVi": "giai đoạn Năm 3 gắn bó tự nhiên, tinh tế và đồng điệu qua từng mùa hoa tuyết",
        "stageEn": "Year 3 affectionate stage, effortless closeness and poetic four-season romance",
        "color": "#C96A5B",
    },
    {
        "yearIndex": 4,
        "yearLabel": "Năm 4 (2019–2020)",
        "title": "Kỳ Quan Phương Đông",
        "subtitle": "Trung Quốc, Ấn Độ & Maldives",
        "stageVi": "giai đoạn Năm 4 điềm đạm hơn, ánh nhìn sâu sắc và tin cậy giữa những kỳ quan cổ đại",
        "stageEn": "Year 4 poised stage, deeper mutual trust and quiet admiration amidst ancient wonders",
        "color": "#7B6D8D",
    },
    {
        "yearIndex": 5,
        "yearLabel": "Năm 5 (2020–2021)",
        "title": "Bản Tình Ca Cổ Điển",
        "subtitle": "Tây Âu",
        "stageVi": "giai đoạn Năm 5 trưởng thành thanh lịch, chín chắn hơn ở cột mốc nửa chặng đường",
        "stageEn": "Year 5 refined half-decade milestone, elegant maturity and calm understated romance",
        "color": "#8C6239",
    },
    {
        "yearIndex": 6,
        "yearLabel": "Năm 6 (2021–2022)",
        "title": "Nắng Gió Địa Trung Hải",
        "subtitle": "Ý, Hy Lạp, Tây Ban Nha & Bồ Đào Nha",
        "stageVi": "giai đoạn Năm 6 nồng ấm và thư thái, tận hưởng từng buổi chiều nắng biển chậm rãi",
        "stageEn": "Year 6 unhurried stage, sunlit Mediterranean warmth and effortless companionship",
        "color": "#3C6E91",
    },
    {
        "yearIndex": 7,
        "yearLabel": "Năm 7 (2022–2023)",
        "title": "Cổ Tích Trung Âu & Huyền Bí Trung Đông",
        "subtitle": "Áo, Séc, Hungary, Croatia, Đức, Thổ Nhĩ Kỳ, Jordan & UAE",
        "stageVi": "giai đoạn Năm 7 chững chạc, thấu hiểu nhau chỉ qua một ánh nhìn lặng lẽ",
        "stageEn": "Year 7 grounded stage, unspoken understanding and steady warmth",
        "color": "#A65E46",
    },
    {
        "yearIndex": 8,
        "yearLabel": "Năm 8 (2023–2024)",
        "title": "Giấc Mơ Châu Mỹ",
        "subtitle": "Bắc Mỹ & Nam Mỹ",
        "stageVi": "giai đoạn Năm 8 bản lĩnh và phóng khoáng, cùng nhau chinh phục những cung đường xa nhất",
        "stageEn": "Year 8 adventurous maturity, confident partnership across vast American horizons",
        "color": "#5E6B5A",
    },
    {
        "yearIndex": 9,
        "yearLabel": "Năm 9 (2024–2025)",
        "title": "Hoang Dã & Đại Dương",
        "subtitle": "Patagonia, Châu Phi & Châu Đại Dương",
        "stageVi": "giai đoạn Năm 9 sâu lắng, trân trọng từng khoảnh khắc bên nhau giữa thiên nhiên nguyên sơ",
        "stageEn": "Year 9 serene depth, quiet gratitude in raw wilderness and ocean horizons",
        "color": "#9B7B3C",
    },
    {
        "yearIndex": 10,
        "yearLabel": "Năm 10 (2025–2026)",
        "title": "Đỉnh Cao Viên Mãn",
        "subtitle": "Bắc Âu & Miền Cực Quang",
        "stageVi": "giai đoạn Năm 10 chín chắn viên mãn, ánh mắt bình yên trọn vẹn sau một thập kỷ đồng hành",
        "stageEn": "Year 10 fulfilled maturity, serene lifelong companionship after ten years together",
        "color": "#2E4F5E",
    },
]

COVER_DATA = {
    "image": "photos/cover.jpg",
    "title": "10 YEARS · 80 PLACES",
    "subtitle": "2016 – 2026 · Hành Trình Kỷ Niệm Mười Năm",
    "promptVi": (
        "Thiết kế ảnh bìa photobook kỷ niệm 10 năm du lịch vòng quanh thế giới của cặp đôi (2016–2026). "
        "Bố cục tối giản sang trọng phong cách tạp chí Kinfolk: ảnh trung tâm là cặp đôi giữ nguyên gương mặt "
        "từ ảnh tham chiếu đứng quay lưng ba phần tư, nắm tay nhau nhìn ra đường chân trời biển núi lúc hoàng hôn vàng ấm; "
        "xung quanh viền bố cục lưới tinh tế ghép mờ các khung ảnh film polaroid nhỏ ghi dấu nhiều địa danh biểu tượng "
        "(Hội An, Kyoto, Paris, Santorini, Cappadocia, Iceland). Tiêu đề typography serif thanh lịch phía trên: "
        '"10 YEARS · 80 PLACES" và dòng phụ nhỏ "2016 – 2026". Chất liệu giấy mỹ thuật màu kem ấm, sắc nâu trầm tinh tế, '
        "màu ảnh film Kodak Portra 400 chân thực, hạt mịn nhẹ, không hiệu ứng AI giả. Tỷ lệ 4:5."
    ),
    "promptEn": (
        "Editorial travel photobook cover celebrating a couple's 10th anniversary journey across 80 destinations (2016–2026). "
        "Minimalist Kinfolk magazine layout on warm cream textured fine-art paper: central candid photograph of the couple "
        "(preserving exact facial identities from reference photo) standing three-quarters from behind, holding hands gazing "
        "toward a golden sunset horizon over sea and mountains, subtly bordered by soft-toned small polaroid film snapshots "
        "from iconic places (Hoi An, Kyoto, Paris, Santorini, Cappadocia, Iceland). Refined serif typography at top reading "
        '"10 YEARS · 80 PLACES" and smaller subtitle "2016 – 2026" in deep espresso ink. Shot on Leica 35mm, Kodak Portra 400 '
        "film emulation, fine organic grain, ultra-realistic, no plastic skin, no AI artifacts --ar 4:5"
    ),
}


def build_prompt_vi(item: dict, chapter: dict) -> str:
    return (
        f"Ảnh chụp đời thực cặp đôi Việt Nam, giữ nguyên gương mặt và đặc điểm nhận diện từ ảnh tham chiếu, "
        f"{chapter['stageVi']}. Đang du lịch tại {item['name']} ({item['country']}), hậu cảnh nổi bật với "
        f"{item['landmarkVi']}, không gian có chiều sâu tự nhiên, ít người qua lại để nổi bật hai nhân vật. "
        f"Trang phục: {item['outfitVi']}, tông màu hài hòa với khung cảnh. "
        f"Hành động tự nhiên: {item['actionVi']}, biểu cảm chân thật, không tạo dáng gượng gạo. "
        f"Ánh sáng & thời điểm: {item['lightingVi']}, ánh sáng tự nhiên mềm mại tạo khối nhẹ trên khuôn mặt. "
        f"Góc máy {item['cameraVi']}, chụp bằng máy ảnh film Leica 35mm, màu ảnh film Kodak Portra 400 ấm áp, "
        f"hạt film mịn tự nhiên, kết cấu da và vải chân thực, ánh sáng điện ảnh, không hiệu ứng AI giả, không làm mịn da quá mức. "
        f"Tỷ lệ khung hình 4:5."
    )


def build_prompt_en(item: dict, chapter: dict) -> str:
    return (
        f"Authentic candid travel photograph of a Vietnamese couple, preserving exact facial identities and likeness from the reference photos, "
        f"{chapter['stageEn']}. Visiting {item['nameEn']}, {item['countryEn']}, with {item['landmarkEn']} clearly visible in the background, "
        f"natural spatial depth, quiet uncrowded atmosphere keeping focus on the couple. "
        f"Wearing {item['outfitEn']}, color palette harmonized naturally with the scenery. "
        f"Natural pose and interaction: {item['actionEn']}, genuine relaxed emotion without stiff posing. "
        f"Lighting: {item['lightingEn']}, soft natural dimensional light on their faces. "
        f"Camera & film stock: {item['cameraEn']}, shot on Leica 35mm rangefinder camera with Kodak Portra 400 film emulation, "
        f"subtle organic film grain, true-to-life skin texture and natural fabric details, cinematic realism, no artificial smoothing, "
        f"no AI-plastic look --ar 4:5"
    )


def validate_all(destinations: list[dict], chapter_map: dict[int, dict]) -> None:
    assert len(destinations) == 80, f"Phải có đúng 80 địa điểm, hiện tại: {len(destinations)}"
    expected_ids = list(range(1, 81))
    actual_ids = [d["id"] for d in destinations]
    assert actual_ids == expected_ids, "ID địa điểm phải liên tục từ 1 đến 80"

    slugs = [d["slug"] for d in destinations]
    assert len(set(slugs)) == 80, "Phát hiện slug bị trùng lặp"

    names = [d["name"] for d in destinations]
    assert len(set(names)) == 80, "Phát hiện tên địa điểm bị trùng lặp"

    for year_idx in range(1, 11):
        count = sum(1 for d in destinations if d["yearIndex"] == year_idx)
        assert count == 8, f"Năm {year_idx} phải có 8 địa điểm, hiện có {count}"

    valid_moods = {
        "warm-sunset",
        "misty-morning",
        "aurora-night",
        "coastal-blue",
        "autumn-gold",
        "snow-winter",
    }
    for d in destinations:
        assert d["yearIndex"] in chapter_map, f"yearIndex không hợp lệ: {d['yearIndex']}"
        assert -90 <= float(d["lat"]) <= 90, f"Vĩ độ sai ở #{d['id']}"
        assert -180 <= float(d["lng"]) <= 180, f"Kinh độ sai ở #{d['id']}"
        assert d["mood"] in valid_moods, f"Mood không hợp lệ ở #{d['id']}: {d['mood']}"
        assert len(d["promptVi"]) >= 250, f"promptVi quá ngắn ở #{d['id']}"
        assert len(d["promptEn"]) >= 250, f"promptEn quá ngắn ở #{d['id']}"


def write_markdown_book(path: Path, data: dict) -> None:
    chapter_map = {c["yearIndex"]: c for c in data["chapters"]}
    lines = [
        "# Bộ 80 Prompt Ảnh Kỷ Niệm 10 Năm · 80 Địa Điểm Vòng Quanh Thế Giới (2016–2026)",
        "",
        "> Chủ đề: **Cặp đôi** · Phong cách: **Leica 35mm / Kodak Portra 400 Film Editorial** · Tỷ lệ khuyến nghị: **4:5**",
        "",
        "## Hướng dẫn giữ đồng bộ gương mặt xuyên suốt cả 80 ảnh",
        "",
        "1. Chuẩn bị 2–4 ảnh chân dung rõ mặt của hai bạn (góc chính diện và góc nghiêng 3/4, ánh sáng tự nhiên).",
        "2. Khi dùng **Midjourney (`--cref` / Omni Reference)**, **Flux / SDXL (IP-Adapter FaceID / InstantID)**, **Gemini / Imagen** hoặc **Kling AI (Character Reference)**: luôn đính kèm ảnh tham chiếu cặp đôi cùng lúc với prompt bên dưới.",
        "3. Nếu muốn khóa thêm đặc điểm ngoại hình cố định (ví dụ: kiểu tóc, chiều cao chênh lệch, đeo kính), hãy chèn thêm 1 câu mô tả ngay sau cụm *\"giữ nguyên gương mặt từ ảnh tham chiếu\"*.",
        "4. Sau khi tạo xong từng ảnh, lưu vào thư mục `photos/` theo đúng tên file được ghi ở mỗi mục (ví dụ `photos/01-hoi-an.jpg` đến `photos/80-jokulsarlon.jpg`, ảnh bìa là `photos/cover.jpg`).",
        "",
        "---",
        "",
        "## Ảnh Bìa Album (`photos/cover.jpg`)",
        "",
        "**Prompt Tiếng Việt:**",
        "```text",
        data["cover"]["promptVi"],
        "```",
        "",
        "**Prompt Tiếng Anh:**",
        "```text",
        data["cover"]["promptEn"],
        "```",
        "",
        "---",
        "",
        "## Bảng Mục Lục Nhanh 80 Địa Điểm",
        "",
        "| STT | Năm | Địa điểm | Quốc gia | File ảnh |",
        "|---:|---|---|---|---|",
    ]

    for item in data["destinations"]:
        ch = chapter_map[item["yearIndex"]]
        lines.append(
            f"| #{item['id']:02d} | {ch['yearLabel']} | {item['name']} | {item['country']} | `{item['photoPath']}` |"
        )

    lines.append("")
    current_year = None
    for item in data["destinations"]:
        if item["yearIndex"] != current_year:
            current_year = item["yearIndex"]
            ch = chapter_map[current_year]
            lines.extend(
                [
                    "---",
                    "",
                    f"## {ch['yearLabel']} — {ch['title']} ({ch['subtitle']})",
                    "",
                ]
            )

        lines.extend(
            [
                f"### #{item['id']:02d}. {item['name']}, {item['country']}",
                f"- **File ảnh:** `{item['photoPath']}` · **Tọa độ:** `{item['lat']}, {item['lng']}`",
                f"- **Ghi chú kỷ niệm:** {item['captionVi']}",
                "",
                "**Prompt Tiếng Việt:**",
                "```text",
                item["promptVi"],
                "```",
                "",
                "**Prompt English:**",
                "```text",
                item["promptEn"],
                "```",
                "",
            ]
        )

    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text("\n".join(lines), encoding="utf-8")


def main() -> None:
    chapter_map = {c["yearIndex"]: c for c in CHAPTERS}
    raw_items = DESTINATIONS_PART_1 + DESTINATIONS_PART_2

    enriched = []
    for raw in raw_items:
        ch = chapter_map[raw["yearIndex"]]
        item = dict(raw)
        item["yearLabel"] = ch["yearLabel"]
        item["chapterTitle"] = ch["title"]
        item["photoPath"] = f"photos/{item['slug']}.jpg"
        item["promptVi"] = build_prompt_vi(item, ch)
        item["promptEn"] = build_prompt_en(item, ch)
        enriched.append(item)

    validate_all(enriched, chapter_map)

    payload = {
        "meta": {
            "title": "10 Years · 80 Places (2016–2026)",
            "defaultCoupleTitle": "Hành Trình Của Hai Đứa",
            "defaultSubtitle": "Mười năm đi qua tám mươi miền đất — từ những chuyến xe tuổi đôi mươi đến dưới bầu trời cực quang.",
            "years": "2016 – 2026",
            "totalPlaces": len(enriched),
            "filmStock": "Leica 35mm · Kodak Portra 400",
        },
        "chapters": CHAPTERS,
        "cover": COVER_DATA,
        "destinations": enriched,
    }

    js_path = ROOT_DIR / "js" / "album-data.js"
    js_path.parent.mkdir(parents=True, exist_ok=True)
    js_content = (
        "// Tự động biên dịch bởi scripts/build_data.py — không sửa tay trực tiếp.\n"
        "window.ALBUM_DATA = "
        + json.dumps(payload, ensure_ascii=False, indent=2)
        + ";\n"
    )
    js_path.write_text(js_content, encoding="utf-8")

    json_path = ROOT_DIR / "data" / "destinations.json"
    json_path.parent.mkdir(parents=True, exist_ok=True)
    json_path.write_text(
        json.dumps(payload, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )

    md_path = ROOT_DIR / "prompts" / "80-prompts-vi-en.md"
    write_markdown_book(md_path, payload)

    guide_path = ROOT_DIR / "photos" / "HUONG-DAN-DAT-TEN-ANH.txt"
    guide_path.parent.mkdir(parents=True, exist_ok=True)
    guide_lines = [
        "QUY TẮC ĐẶT TÊN ẢNH TRONG THƯ MỤC photos/",
        "=" * 48,
        "Ảnh bìa album: photos/cover.jpg",
        "",
    ] + [
        f"#{d['id']:02d} | {d['yearLabel']} | {d['name']}, {d['country']} -> {d['photoPath']}"
        for d in enriched
    ]
    guide_path.write_text("\n".join(guide_lines) + "\n", encoding="utf-8")

    print(
        f"Biên dịch thành công: {len(enriched)} địa điểm / {len(CHAPTERS)} chương -> "
        f"{js_path.relative_to(ROOT_DIR)}, {json_path.relative_to(ROOT_DIR)}, "
        f"{md_path.relative_to(ROOT_DIR)}, {guide_path.relative_to(ROOT_DIR)}"
    )


if __name__ == "__main__":
    main()
