# Paperlogy · 자체 호스팅 폰트

- 제작자 공식 페이지: https://freesentation.blog/paperlogyfont
- 원본: https://github.com/Freesentation/paperlogy/raw/refs/heads/main/Paperlogy-1.001.zip
- 라이선스 원문: https://www.designptn.com/wp-content/uploads/2024/08/OFL-license.txt
- 확인일: 2026-10-24
- 저작권: Copyright 2024 The PAPERLOGY Authors (https://freesentation.blog/paperlogy)

공식 1.001 TTF 9개(Thin~Black)를 fontTools의 WOFF2 압축으로 변환했습니다.
글리프·이름·메타데이터는 변경하지 않았습니다. CDN을 호출하지 않으며 이 폴더에서 직접 제공합니다.
SHA-256은 manifest.json에 기록했습니다. 원본 저작권 고지와 OFL 전문은 OFL-license.txt에 동봉했습니다.

SIL Open Font License 1.1은 소프트웨어와 함께 제공·임베딩·수정·재배포를 허용합니다.
폰트 단독 판매와 다른 라이선스로의 변경은 허용하지 않습니다. 재배포 시 저작권 고지와 라이선스를 함께 유지해야 합니다.
라이선스에 별도의 Reserved Font Name 지정은 없습니다. 폰트 저작자를 이 서비스의 보증인처럼 표시하지 않습니다.

변환 재현: fonttools[woff]를 설치한 Python 환경에서 각 TTF에 대해
`font = TTFont(path); font.flavor = 'woff2'; font.save(output)`를 실행합니다.
