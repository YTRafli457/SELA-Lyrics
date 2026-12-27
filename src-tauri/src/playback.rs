// Only the main window controls the system endpoint. Never restore a saved
// local-player gain to Windows, change the mute switch or open a microphone.
use windows::{
    core::PCSTR,
    Win32::{
        Media::Audio::{
            eMultimedia, eRender, Endpoints::IAudioEndpointVolume, IMMDeviceEnumerator,
            MMDeviceEnumerator, PlaySoundA, SND_ASYNC, SND_MEMORY, SND_NODEFAULT, SND_SYNC,
        },
        System::{
            Com::{CoCreateInstance, CLSCTX_ALL},
            WinRT::{RoInitialize, RO_INIT_MULTITHREADED},
        },
    },
};

fn endpoint(level: Option<f32>) -> windows::core::Result<(f32, bool)> {
    // SAFETY: COM is initialized on this worker. Interfaces are dropped
    // before the apartment, and no pointers escape the worker.
    unsafe {
        RoInitialize(RO_INIT_MULTITHREADED)?;
        let _apartment = super::Apartment;
        let devices: IMMDeviceEnumerator = CoCreateInstance(&MMDeviceEnumerator, None, CLSCTX_ALL)?;
        let device = devices.GetDefaultAudioEndpoint(eRender, eMultimedia)?;
        let volume: IAudioEndpointVolume = device.Activate(CLSCTX_ALL, None)?;
        if let Some(value) = level {
            volume.SetMasterVolumeLevelScalar(value, std::ptr::null())?;
        }
        Ok((volume.GetMasterVolumeLevelScalar()?, volume.GetMute()?.as_bool()))
    }
}

#[tauri::command]
pub async fn windows_volume(window: tauri::WebviewWindow, level: Option<f32>) -> Result<(f32, bool), String> {
    if window.label() != "main" || level.is_some_and(|v| !(0.0..=1.0).contains(&v)) {
        return Err("Invalid volume request".into());
    }
    tauri::async_runtime::spawn_blocking(move || endpoint(level).map_err(|e| e.to_string()))
        .await.map_err(|e| e.to_string())?
}

#[tauri::command]
pub fn welcome_sound(window: tauri::WebviewWindow, play: bool) -> bool {
    if window.label() != "main" { return false; }
    // SAFETY: SND_MEMORY uses the raw RIFF data. The embedded bytes live
    // for the entire asynchronous playback, even if the intro is skipped.
    unsafe {
        if play {
            let data = include_bytes!("../welcome.wav");
            PlaySoundA(PCSTR(data.as_ptr()), None, SND_ASYNC | SND_MEMORY | SND_NODEFAULT).as_bool()
        } else {
            PlaySoundA(PCSTR::null(), None, SND_SYNC).as_bool()
        }
    }
}
