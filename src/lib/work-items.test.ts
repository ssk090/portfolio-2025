import { describe, expect, it } from "vitest"
import {
  certifications,
  educationItems,
  internshipItems,
  workCompanies,
} from "./work-items"
import { site } from "./site"

const steDash = /\u2014|\u2013/

describe("workCompanies", () => {
  it("keeps public email on work@ and current Person title", () => {
    expect(site.email).toBe("shivanandasai.work@gmail.com")
    expect(site.email).not.toContain(".38@")
    expect(site.jobTitle).toBe("Lead Engineer")
  })

  it("models the Altir promotion within one company", () => {
    const altir = workCompanies.find(
      (company) => company.title === "altir india private limited",
    )
    expect(altir).toBeDefined()
    expect(altir?.href).toBe("https://www.altir.co/")
    expect(altir?.location).toBe("hyderabad, india")
    expect(altir?.roles).toHaveLength(2)

    expect(altir?.roles[0]).toMatchObject({
      title: "lead engineer",
      period: "nov 2026 - present",
      location: "hyderabad, india",
    })
    expect(altir?.roles[1]).toMatchObject({
      title: "senior software engineer",
      period: "apr 2023 - oct 2026",
    })
    const current = altir?.roles[0].description?.join(" ")
    expect(current).toContain("java backend")
    expect(current).toContain("ai tools")
    const senior = altir?.roles[1].description?.join(" ")
    expect(senior).toContain("two months")
    expect(senior).toContain("positive client feedback")
    expect(senior).toContain("client-facing workflows")
    expect(JSON.stringify(altir)).not.toMatch(steDash)

    for (const role of altir?.roles ?? []) {
      expect(role.title).not.toContain(";")
      expect(role.period).not.toContain(";")
    }
  })

  it("models Infosys as one company with latest designation only", () => {
    const infosys = workCompanies.find(
      (company) => company.title === "infosys limited",
    )
    expect(infosys).toBeDefined()
    expect(infosys?.href).toBe("https://www.infosys.com/")
    expect(infosys?.location).toBe("hyderabad, india")
    expect(infosys?.roles).toHaveLength(1)

    expect(infosys?.roles[0]).toMatchObject({
      title: "senior systems engineer",
      period: "nov 2020 - mar 2023",
      location: "hyderabad, india",
    })
    expect(infosys?.roles[0]?.description).toBeUndefined()

    const [usability, testing] = infosys?.description ?? []
    expect(usability).toContain("up to 60%")
    expect(usability).toContain("react")
    expect(usability).toContain("angular")
    expect(usability).toContain("typescript")
    expect(testing).toContain("unit test coverage from 65% to 85%")
    expect(testing).toContain("spring boot apis")
    expect(testing).toContain("mysql")
    expect(JSON.stringify(infosys)).not.toMatch(steDash)

    for (const role of infosys?.roles ?? []) {
      expect(role.title).not.toContain(";")
      expect(role.period).not.toContain(";")
    }
  })

  it("keeps work experience as two company blocks only", () => {
    expect(workCompanies).toHaveLength(2)
    expect(workCompanies.map((c) => c.title)).toEqual([
      "altir india private limited",
      "infosys limited",
    ])
  })

  it("includes AAI and BSNL internships", () => {
    expect(internshipItems).toHaveLength(2)
    expect(internshipItems[0]?.title).toContain("airports authority")
    expect(internshipItems[0]?.period?.toLowerCase()).toContain("2019")
    expect(internshipItems[0]?.location?.toLowerCase()).toContain("bhubaneswar")
    expect(internshipItems[1]?.title).toContain("bharat sanchar")
    expect(internshipItems[1]?.period?.toLowerCase()).toContain("2018")
  })

  it("includes education timeline through 10th", () => {
    expect(educationItems.map((item) => item.title)).toEqual([
      "siksha o anusandhan university",
      "shivam junior college",
      "kendriya vidyalaya",
    ])
    expect(educationItems[0]?.role.toLowerCase()).toContain("btech")
    expect(educationItems[0]?.period).toBe("2016 - 2020")
    expect(educationItems[0]?.description).toContain("9.29 cgpa")
    expect(educationItems[1]?.role).toBe("12th")
    expect(educationItems[2]?.role).toBe("10th")
  })

  it("lists lowercase certification badges", () => {
    expect([...certifications]).toEqual([
      "python quick start",
      "aws educate intro to gen ai",
      "career edge - knockdown the lockdown",
      "full stack web development",
      "automate your workflows with generative ai",
    ])
    for (const cert of certifications) {
      expect(cert).toBe(cert.toLowerCase())
      expect(cert).not.toMatch(steDash)
    }
  })
})
