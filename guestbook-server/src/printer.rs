use escpos::printer::Printer;
use escpos::utils::JustifyMode;
use escpos::utils::{BitImageOption, BitImageSize, DebugMode, Protocol};
use escpos::{driver::UsbDriver, errors::Result};

use std::path::Path;

pub fn print_drawing(filename: &String) -> Result<()> {
    let driver = UsbDriver::open(0x04b8, 0x0202, None, Some(&[]))?;
    let mut printer = Printer::new(driver, Protocol::default(), None);
    printer
        .debug_mode(Some(DebugMode::Hex))
        .init()?
        .writeln(&create_title(filename))?
        .justify(JustifyMode::CENTER)?
        .bit_image_option(
            &format!("./{filename}"),
            BitImageOption::new(Some(512), None, BitImageSize::Normal)?,
        )?
        .feed()?
        .print_cut()?;

    Ok(())
}

fn create_title(filename: &str) -> String {
    let file_name = Path::new(filename)
        .file_name()
        .and_then(|s| s.to_str())
        .unwrap_or(filename);

    if let Some((full_timestamp, rest)) = file_name.rsplit_once('-') {
        let name = rest.strip_suffix(".png").unwrap_or(rest);
        if full_timestamp.len() >= 10 {
            let date_part = &full_timestamp[..10];
            let mut components = date_part.split('-');

            if let (Some(y), Some(m), Some(d)) =
                (components.next(), components.next(), components.next())
            {
                return format!("{name} - {d}-{m}-{y}");
            }
        }
        return name.to_string();
    }
    file_name.to_string()
}
