// Detecção de leitor de telas (Windows): NVDA e JAWS, quando
// ativos, ligam a bandeira SPI_GETSCREENREADER do sistema — é o
// jeito OFICIAL de perguntar ao Windows "há um leitor de telas
// rodando?". A página pergunta uma vez no boot (comando
// 'screen_reader_active') e usa a resposta para SEMEAR o padrão
// dos interruptores de acessibilidade (dicas sonoras e anúncios)
// de quem nunca escolheu — a escolha salva da pessoa sempre
// manda sobre a detecção (ver audio.js). FFI cru para a user32,
// sem crate nova: a leitura é uma chamada só. Fora do Windows,
// a resposta é "não detectado" (a semeadura cai no padrão
// desligado, e os interruptores seguem mudáveis nas opções).
#[cfg(target_os = "windows")]
fn screen_reader_active_impl() -> bool {
    // SPI_GETSCREENREADER (winuser.h)
    const SPI_GETSCREENREADER: u32 = 0x0046;
    #[link(name = "user32")]
    extern "system" {
        fn SystemParametersInfoW(
            ui_action: u32,
            ui_param: u32,
            pv_param: *mut std::ffi::c_void,
            f_win_ini: u32,
        ) -> i32; // BOOL
    }
    let mut flag: i32 = 0;
    let ok = unsafe {
        SystemParametersInfoW(
            SPI_GETSCREENREADER,
            0,
            &mut flag as *mut i32 as *mut std::ffi::c_void,
            0,
        )
    };
    ok != 0 && flag != 0
}

#[tauri::command]
fn screen_reader_active() -> bool {
    #[cfg(target_os = "windows")]
    {
        screen_reader_active_impl()
    }
    #[cfg(not(target_os = "windows"))]
    {
        false
    }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![screen_reader_active])
        .run(tauri::generate_context!())
        .expect("failed to run Miner Roguelike");
}
