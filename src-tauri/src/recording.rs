// A capture surface is independent of the monitor layout. Keep the output- prefix
// so the existing shutdown and update guards also cover this window.
use tauri::{Emitter, Manager, PhysicalPosition, PhysicalSize, WebviewWindow};

const LABEL: &str = "output-recording";

// Use whole, even physical pixels for the encoder, including at fractional DPI.
fn dimensions(ratio: &str, width: u32, height: u32) -> Result<PhysicalSize<u32>, String> {
    let (x, y) = match ratio {
        "1:1" => (1, 1),
        "9:16" => (9, 16),
        _ => return Err("Unknown recording ratio".into()),
    };
    let scale = (width.min(1080) / x).min(height.min(1920) / y) / 2 * 2;
    if scale == 0 {
        return Err("Not enough screen space".into());
    }
    Ok(PhysicalSize::new(x * scale, y * scale))
}

#[tauri::command]
pub async fn recording_window(window: WebviewWindow, ratio: String) -> Result<(), String> {
    if window.label() != "main" && !(window.label() == LABEL && ratio == "default") {
        return Err("Controller only".into());
    }
    let existing = window.get_webview_window(LABEL);
    if ratio == "default" {
        if let Some(view) = existing {
            view.close().map_err(|e| e.to_string())?;
        }
        return Ok(());
    }

    let monitor = window.current_monitor().map_err(|e| e.to_string())?
        .ok_or("Monitor unavailable")?;
    let area = monitor.work_area();
    let size = dimensions(&ratio, area.size.width, area.size.height)?;
    let position = PhysicalPosition::new(
        area.position.x + ((area.size.width - size.width) / 2) as i32,
        area.position.y + ((area.size.height - size.height) / 2) as i32,
    );

    // Resize the same source so Window Capture keeps its handle on a ratio change.
    let view = match existing {
        Some(view) => view,
        None => {
            let view = tauri::WebviewWindowBuilder::new(
                window.app_handle(), LABEL, tauri::WebviewUrl::App("index.html".into()),
            )
            .title("SELA Capture")
            .visible(false)
            .decorations(false)
            .shadow(false)
            .resizable(false)
            .maximizable(false)
            .disable_drag_drop_handler()
            .initialization_script("window.__SELA_OUTPUT = -2;")
            .build().map_err(|e| e.to_string())?;
            let app = window.app_handle().clone();
            view.on_window_event(move |event| {
                if matches!(event, tauri::WindowEvent::Destroyed) {
                    let _ = app.emit_to("main", "recording-closed", ());
                }
            });
            view
        }
    };
    let result = view.unminimize()
        .and_then(|_| view.set_position(position))
        .and_then(|_| view.set_size(size))
        .and_then(|_| view.show())
        .and_then(|_| view.set_focus());
    if result.is_err() {
        let _ = view.close();
    }
    result.map_err(|e| e.to_string())
}

#[tauri::command]
pub fn drag_recording(window: WebviewWindow) -> Result<(), String> {
    if window.label() != LABEL {
        return Err("Recording window only".into());
    }
    window.start_dragging().map_err(|e| e.to_string())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn recording_fits_the_work_area_without_rounding_the_ratio() {
        for (w, h) in [(1366, 721), (1920, 1040), (807, 1221), (3840, 2160)] {
            for (ratio, x, y) in [("1:1", 1, 1), ("9:16", 9, 16)] {
                let size = dimensions(ratio, w, h).unwrap();
                assert!(size.width <= w && size.height <= h);
                assert_eq!(size.width * y, size.height * x);
                assert_eq!((size.width % 2, size.height % 2), (0, 0));
            }
        }
        assert_eq!(dimensions("9:16", 3840, 2160).unwrap(), PhysicalSize::new(1080, 1920));
        assert_eq!(dimensions("1:1", 3840, 2160).unwrap(), PhysicalSize::new(1080, 1080));
        assert!(dimensions("16:9", 1920, 1080).is_err());
        assert!(dimensions("9:16", 0, 0).is_err());
    }
}
