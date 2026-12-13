export const periods = ['1927—1969', '1970—1989', '1990—2009', '2010—2019', '2020—2024'];
export const projects = [
  [1927, 'Metropolis', '大都会', '方远', 0],
  [1956, 'Forbidden Planet', '禁忌星球', '邱少念', 0],
  [1977, 'Star Wars A New Hope', '星球大战：新希望', '刘心', 1],
  [1986, 'Aliens', '异形2', '李欣怡', 1],
  [1999, 'The Iron Giant', '钢铁巨人', '雷思果', 2],
  [2008, 'Iron Man', '钢铁侠', '欧阳谢奕', 2],
  [2013, 'Pacific Rim', '环太平洋', '汤卓楠', 3],
  [2014, 'Ex Machina', '机械姬', '吴霜', 3],
  [2023, 'The Wandering Earth II', '流浪地球2', '张可晗', 4],
].map(([year, name, titleCn, student, period], i) => ({
  i, id: `${name.toLowerCase().replaceAll(' ', '-')}-${year}`, year,
  period: periods[period], titleCn,
  titleEn: i === 2 ? 'Star Wars: A New Hope' : name, student,
  poster: `assets/posters/${year}_${name.replaceAll(' ', '_')}.jpg`,
  pdf: `assets/pdfs/${year}_${name.replaceAll(' ', '_')}.pdf`,
  robotNames: [], keywords: [], summary: '',
}));
