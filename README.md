A guestbook for visitors to our home. Images are saved locally on the raspberry pi and also printed using a heat printer.

The guestbook "server" is written in rust using the escpos-rs library: `https://github.com/fabienbellanger/escpos-rs`. It's sent to a raspberry pi hooked up to an Epson TM-T88IV thermal printer.

guestbook-server is compiled using cross.

guestbook-ui is AI generated.

- [ ] Support apostrophe's in submitted names
- [ ] Add handling to remove spaces from saved filenames
