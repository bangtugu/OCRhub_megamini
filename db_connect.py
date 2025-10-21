import oracledb

oracledb.init_oracle_client(
    # lib_dir=r"C:\Users\PC1\Desktop\oracle\instantclient-basic-windows.x64-19.28.0.0.0dbru\instantclient_19_28"
    lib_dir=r"PATH"
)

def get_connection():
    return oracledb.connect(
        user="유저",
        password="비밀번호",
        dsn="localhost:1521/xe"
    )