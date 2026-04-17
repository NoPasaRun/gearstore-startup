SERVICE_NAME="bluetooth-sender"
PROJECT_DIR="/home/bogdan/gearstore"
ENV_FILE="${PROJECT_DIR}/prod.env"
VENV_DIR="${PROJECT_DIR}/.venv"
APP_DIR="${PROJECT_DIR}/backend/bluetooth"
LOG_FILE="/var/log/${SERVICE_NAME}.log"

CMD=$(cat <<EOF
source ${VENV_DIR}/bin/activate && \
cd ${APP_DIR} && \
exec python3 main.py
EOF
)

UNIT_FILE="/etc/systemd/system/${SERVICE_NAME}.service"
sudo touch "$UNIT_FILE"
sudo chmod 666 "$UNIT_FILE"

{
    echo "[Unit]"
    echo "Description=Bluetooth Sender Service"
    echo "After=gearstore.service"
    echo "Requires=gearstore.service"
    echo ""
    echo "[Service]"
    echo "EnvironmentFile=${ENV_FILE}"
    echo "ExecStart=/bin/bash -c '$CMD'"
    echo "Restart=on-failure"
    echo "User=${USER}"
    echo "WorkingDirectory=${APP_DIR}"
    echo "StandardOutput=append:${LOG_FILE}"
    echo "StandardError=append:${LOG_FILE}"
    echo ""
    echo "[Install]"
    echo "WantedBy=multi-user.target"
} | sudo tee "$UNIT_FILE" > /dev/null

sudo chown root:root "$UNIT_FILE"
sudo chmod 644 "$UNIT_FILE"

sudo systemctl daemon-reload
sudo systemctl enable "${SERVICE_NAME}.service"