// The webview supplies data and a suggested name only. The user chooses the path.
use std::{
    ffi::OsString,
    fs::{self, OpenOptions},
    io::{self, Write},
    os::windows::ffi::OsStringExt,
    path::{Path, PathBuf},
    sync::atomic::{AtomicU64, Ordering},
};
use windows::{
    core::{PCWSTR, PWSTR},
    Win32::{Foundation::HWND, UI::Controls::Dialogs::*},
};

fn format_for(kind: &str, data: &str) -> Result<&'static str, String> {
    let (extension, limit) = match kind {
        "mix" => ("json", 190_000),
        "studio" => ("json", 200_000),
        "template" => ("sela", 20 * 1024 * 1024),
        _ => return Err("format".into()),
    };
    if data.len() > limit { return Err("size".into()); }
    if !data.starts_with('{') || !data.ends_with('}') { return Err("format".into()); }
    Ok(extension)
}

fn suggested(name: &str, ext: &str) -> String {
    let clean: String = name.chars().take(64).map(|c|
        if c.is_alphanumeric() || " -_".contains(c) { c } else { '_' }
    ).collect();
    format!("SELA-{}.{}", clean.trim(), ext)
}

fn choose(owner: isize, name: &str, ext: &str) -> Result<Option<PathBuf>, String> {
    let mut buffer = vec![0u16; 32768];
    for (dst, unit) in buffer.iter_mut().zip(suggested(name, ext).encode_utf16()) {
        *dst = unit;
    }
    let filter: Vec<_> = format!("SELA (*.{ext})\0*.{ext}\0\0").encode_utf16().collect();
    let extension: Vec<_> = format!("{ext}\0").encode_utf16().collect();
    let mut dialog = OPENFILENAMEW {
        lStructSize: std::mem::size_of::<OPENFILENAMEW>() as u32,
        hwndOwner: HWND(owner as _),
        lpstrFilter: PCWSTR(filter.as_ptr()),
        nFilterIndex: 1,
        lpstrDefExt: PCWSTR(extension.as_ptr()),
        lpstrFile: PWSTR(buffer.as_mut_ptr()),
        nMaxFile: buffer.len() as u32,
        Flags: OFN_OVERWRITEPROMPT | OFN_PATHMUSTEXIST | OFN_NOCHANGEDIR |
               OFN_EXPLORER | OFN_HIDEREADONLY,
        ..Default::default()
    };
    // All UTF-16 storage outlives this modal call. Zero extended error means Cancel.
    if !unsafe { GetSaveFileNameW(&mut dialog) }.as_bool() {
        if unsafe { CommDlgExtendedError() }.0 == 0 { return Ok(None); }
        return Err("dialog".into());
    }
    let end = buffer.iter().position(|&v| v == 0).ok_or("dialog")?;
    Ok(Some(PathBuf::from(OsString::from_wide(&buffer[..end]))))
}

fn write_preset(path: &Path, ext: &str, data: &[u8]) -> io::Result<()> {
    if !path.extension().is_some_and(|e| e.eq_ignore_ascii_case(ext))
        || !path.file_name().is_some_and(|n| !n.to_string_lossy().contains(':'))
    {
        return Err(io::ErrorKind::InvalidInput.into());
    }
    // Flush a sibling file before replacing a previously saved preset.
    static ID: AtomicU64 = AtomicU64::new(0);
    let tmp = path.with_file_name(format!(".sela-{}-{}.tmp", std::process::id(), ID.fetch_add(1, Ordering::Relaxed)));
    let mut file = OpenOptions::new().write(true).create_new(true).open(&tmp)?;
    let written = file.write_all(data).and_then(|_| file.sync_all());
    drop(file);
    let result = written.and_then(|_| fs::rename(&tmp, path));
    if result.is_err() { let _ = fs::remove_file(tmp); }
    result
}

#[tauri::command]
pub async fn export_preset(window: tauri::WebviewWindow, kind: String, name: String, data: String) -> Result<bool, String> {
    if window.label() != "main" { return Err("window".into()); }
    let ext = format_for(&kind, &data)?;
    let owner = window.hwnd().map_err(|_| "window")?.0 as isize;
    tauri::async_runtime::spawn_blocking(move || {
        let Some(path) = choose(owner, &name, ext)? else { return Ok(false) };
        write_preset(&path, ext, data.as_bytes()).map_err(|err|
            if err.kind() == io::ErrorKind::InvalidInput { "extension" } else { "write" }
        )?;
        Ok(true)
    }).await.map_err(|_| "dialog")?
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn limit_and_name_follow_import_formats() {
        assert_eq!(format_for("mix", "{}").unwrap(), "json");
        assert_eq!(format_for("studio", "{}").unwrap(), "json");
        assert_eq!(format_for("template", "{}").unwrap(), "sela");
        assert!(format_for("mix", &"x".repeat(190_001)).is_err());
        assert!(format_for("script", "{}").is_err());
        assert_eq!(suggested("../NUL:?", "json"), "SELA-___NUL__.json");
    }

    #[test]
    fn replace_utf8_and_preserve_wrong_extension() {
        let dir = std::env::temp_dir().join(format!("sela-export-{}", std::process::id()));
        fs::create_dir_all(&dir).unwrap();
        let target = dir.join("Pagi ☀.JSON");
        write_preset(&target, "json", b"{}").unwrap();
        let data = r#"{"name":"Hujan ☂"}"#.as_bytes();
        write_preset(&target, "json", data).unwrap();
        assert!(write_preset(&target, "sela", b"{}").is_err());
        assert_eq!(fs::read(&target).unwrap(), data);
        assert_eq!(fs::read_dir(&dir).unwrap().count(), 1);
        fs::remove_file(target).unwrap();
        fs::remove_dir(dir).unwrap();
    }
}
