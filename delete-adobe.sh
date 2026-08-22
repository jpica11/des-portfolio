#!/bin/bash

echo "===== REMOVING VIRTUALBOX + NORDVPN ====="
echo

echo "Stopping running processes..."

sudo pkill -f VirtualBox 2>/dev/null
sudo pkill -f VBox 2>/dev/null
sudo pkill -f NordVPN 2>/dev/null
sudo pkill -f nordvpn 2>/dev/null

echo
echo "Removing applications..."

sudo rm -rf "/Applications/VirtualBox.app"
sudo rm -rf "/Applications/NordVPN.app"

echo
echo "Removing VirtualBox files..."

rm -rf ~/Library/VirtualBox

sudo rm -rf /Library/Application\ Support/VirtualBox
sudo rm -rf /Library/LaunchDaemons/org.virtualbox.*
sudo rm -rf /Library/Preferences/org.virtualbox.*

sudo rm -rf /Library/Extensions/VBoxDrv.kext
sudo rm -rf /Library/Extensions/VBoxNetAdp.kext
sudo rm -rf /Library/Extensions/VBoxNetFlt.kext
sudo rm -rf /Library/Extensions/VBoxUSB.kext

echo
echo "Removing NordVPN files..."

rm -rf ~/Library/Application\ Support/NordVPN
rm -rf ~/Library/Caches/com.nordvpn.*
rm -rf ~/Library/Preferences/com.nordvpn.*
rm -rf ~/Library/Logs/NordVPN

sudo rm -rf /Library/Application\ Support/NordVPN
sudo rm -rf /Library/LaunchAgents/com.nordvpn.*
sudo rm -rf /Library/LaunchDaemons/com.nordvpn.*

echo
echo "Removing package receipts..."

pkgutil --pkgs | grep -Ei 'virtualbox|nordvpn' | while read pkg; do
    sudo pkgutil --forget "$pkg"
done

echo
echo "OPTIONAL: Checking for large VM files..."

find ~/ -type f \( -name "*.vdi" -o -name "*.vmdk" -o -name "*.vbox" \) 2>/dev/null

echo
echo "Cleanup complete."
echo "A restart is strongly recommended."