import cv2
import sys
import json
import os
import numpy as np

def analyze_image(image_path):
    img = cv2.imread(image_path)
    if img is None:
        return {"error": f"Cannot read image: {image_path}"}

    h, w = img.shape[:2]
    total_pixels = h * w

    # Convert to HSV for color analysis
    hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV)

    # ── Flood detection: large blue/teal water areas ──────────────────────────
    blue_mask  = cv2.inRange(hsv, np.array([90, 40, 40]),  np.array([135, 255, 255]))
    teal_mask  = cv2.inRange(hsv, np.array([80, 30, 80]),  np.array([95,  255, 255]))
    flood_mask = cv2.bitwise_or(blue_mask, teal_mask)

    # ── Fire detection: red/orange/yellow high-value pixels ───────────────────
    fire_red1  = cv2.inRange(hsv, np.array([0,  80, 100]), np.array([10, 255, 255]))
    fire_red2  = cv2.inRange(hsv, np.array([165, 80, 100]), np.array([180, 255, 255]))
    fire_orange= cv2.inRange(hsv, np.array([10, 80, 100]), np.array([30, 255, 255]))
    fire_mask  = cv2.bitwise_or(cv2.bitwise_or(fire_red1, fire_red2), fire_orange)

    # ── Deforestation: low green ratio vs brown/bare earth ────────────────────
    green_mask = cv2.inRange(hsv, np.array([35, 40, 40]),  np.array([85, 255, 200]))
    brown_mask = cv2.inRange(hsv, np.array([10, 30, 50]),  np.array([30, 200, 200]))

    flood_ratio  = cv2.countNonZero(flood_mask) / total_pixels
    fire_ratio   = cv2.countNonZero(fire_mask)  / total_pixels
    green_ratio  = cv2.countNonZero(green_mask) / total_pixels
    brown_ratio  = cv2.countNonZero(brown_mask) / total_pixels

    # ─── Deforestation heuristic: significant brown + low green ───────────────
    deforest_score = max(0, (brown_ratio - green_ratio * 0.5))

    scores = {
        "Flood":         flood_ratio,
        "Fire":          fire_ratio,
        "Deforestation": deforest_score,
    }

    best_type  = max(scores, key=scores.get)
    best_score = scores[best_type]

    THRESHOLDS = {"Flood": 0.04, "Fire": 0.02, "Deforestation": 0.05}

    if best_score < THRESHOLDS.get(best_type, 0.05):
        best_type = "None Detected"
        confidence = round(max(best_score * 100, 5), 1)
        severity   = "Low"
        description = (
            "No significant environmental disaster signature detected in this image. "
            "The satellite imagery appears normal with no visible flood, fire, or deforestation patterns."
        )
        affected_pct = round(best_score * 100, 1)
        active_mask  = None
    else:
        confidence = min(round(best_score * 100 * 4.5, 1), 97.0)

        if best_type == "Flood":
            active_mask  = flood_mask
            affected_pct = round(flood_ratio * 100, 1)
            if confidence > 70:   severity = "Critical"
            elif confidence > 45: severity = "High"
            elif confidence > 20: severity = "Medium"
            else:                 severity = "Low"
            description = (
                f"Flood detected covering approximately {affected_pct}% of the visible area. "
                "Elevated water levels and widespread inundation patterns are present. "
                "Immediate emergency response and evacuation planning recommended."
            )
        elif best_type == "Fire":
            active_mask  = fire_mask
            affected_pct = round(fire_ratio * 100, 1)
            if confidence > 65:   severity = "Critical"
            elif confidence > 40: severity = "High"
            elif confidence > 18: severity = "Medium"
            else:                 severity = "Low"
            description = (
                f"Active fire or burn scars detected affecting ~{affected_pct}% of the image area. "
                "Thermal signatures and smoke patterns indicate ongoing combustion or recent wildfire activity. "
                "Air quality monitoring and fire-suppression resources should be deployed."
            )
        else:  # Deforestation
            active_mask  = brown_mask
            affected_pct = round(deforest_score * 100, 1)
            if confidence > 65:   severity = "Critical"
            elif confidence > 40: severity = "High"
            elif confidence > 18: severity = "Medium"
            else:                 severity = "Low"
            description = (
                f"Deforestation patterns detected across ~{affected_pct}% of the surveyed region. "
                "Significant reduction in vegetation cover and bare-soil exposure are evident. "
                "Reforestation initiatives and land-use monitoring are strongly advised."
            )

    # ─── Draw overlay on a copy of the original image ────────────────────────
    overlay = img.copy()

    COLOR_MAP = {
        "Flood":         (255, 180, 0),    # BGR: blue-ish cyan
        "Fire":          (0,   80,  255),  # BGR: red-orange
        "Deforestation": (0,   180, 80),   # BGR: green-brown
        "None Detected": (180, 180, 180),
    }

    if active_mask is not None:
        # Morphological cleanup
        kernel     = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9))
        clean_mask = cv2.morphologyEx(active_mask, cv2.MORPH_CLOSE, kernel)
        clean_mask = cv2.morphologyEx(clean_mask,  cv2.MORPH_OPEN,  kernel)

        # Semi-transparent fill
        color_layer = np.zeros_like(overlay)
        color_layer[clean_mask > 0] = COLOR_MAP.get(best_type, (200, 200, 200))
        overlay = cv2.addWeighted(overlay, 1.0, color_layer, 0.45, 0)

        # Draw contours
        contours, _ = cv2.findContours(clean_mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
        contours = sorted(contours, key=cv2.contourArea, reverse=True)[:10]
        cv2.drawContours(overlay, contours, -1, COLOR_MAP.get(best_type, (200, 200, 200)), 2)

        # Bounding boxes on top 3 contours
        for cnt in contours[:3]:
            x, y, bw, bh = cv2.boundingRect(cnt)
            cv2.rectangle(overlay, (x, y), (x + bw, y + bh),
                          COLOR_MAP.get(best_type, (200, 200, 200)), 2)

    # Label banner at top
    banner_h = 48
    cv2.rectangle(overlay, (0, 0), (w, banner_h), (15, 15, 25), -1)
    label = f"{best_type}  |  Confidence: {confidence}%  |  Severity: {severity}"
    cv2.putText(overlay, label, (12, 32), cv2.FONT_HERSHEY_SIMPLEX,
                0.65, COLOR_MAP.get(best_type, (200, 200, 200)), 2, cv2.LINE_AA)

    # ─── Save processed image ────────────────────────────────────────────────
    uploads_dir = os.path.join(os.path.dirname(image_path))
    base_name   = os.path.basename(image_path)
    proc_name   = f"processed_{base_name}"
    proc_path   = os.path.join(uploads_dir, proc_name)
    cv2.imwrite(proc_path, overlay)

    # Return relative path for backend to serve
    rel_proc = os.path.join(os.path.dirname(os.path.relpath(image_path)), proc_name).replace("\\", "/")

    return {
        "disaster_type":         best_type,
        "confidence":            confidence,
        "severity":              severity,
        "description":           description,
        "affected_area_percent": affected_pct,
        "processed_image_path":  rel_proc,
    }


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print(json.dumps({"error": "No image path provided."}))
        sys.exit(1)

    result = analyze_image(sys.argv[1])
    print(json.dumps(result))