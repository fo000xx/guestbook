use axum::Json;
use base64::{Engine as _, engine::general_purpose::STANDARD};
use serde::Deserialize;
use std::fs;

use crate::printer;

#[derive(Deserialize)]
pub struct DrawingSubmission {
    image: String,
    timestamp: String,
    name: String,
}

pub async fn handle_drawing(Json(payload): Json<DrawingSubmission>) {
    let Ok(filename) = save_drawing(Json(payload)) else {
        return;
    };

    if let Err(e) = printer::print_drawing(&filename) {
        println!("Failed to print {filename}: {e}");
        return;
    }

    if let Err(e) = fs::rename(&filename, format!("./printed/{filename}")) {
        println!("Failed to move file: {e}");
    }
}

fn save_drawing(
    Json(payload): Json<DrawingSubmission>,
) -> Result<String, Box<dyn std::error::Error>> {
    let timestamp = payload.timestamp;
    let name = payload.name;
    let filename = format!("{timestamp}-{name}.png");
    let base64_image = payload
        .image
        .strip_prefix("data:image/png;base64,")
        .unwrap_or(&payload.image);
    let image = STANDARD.decode(base64_image)?;

    let folder = "printed";
    fs::create_dir_all(folder)?;
    let path = std::path::Path::new(folder).join(&filename);
    fs::write(&path, &image)?;

    Ok(path.to_string_lossy().to_string())
}
