function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function getCurrentDateTime(): Promise<Date> {
  await delay(1000);
  return new Date();
}

export default async function Home() {
  const currentDate = {
    dateTime: (await getCurrentDateTime()).toISOString(),
  };
  return (
    <>
      <p>Stale Data: {currentDate.dateTime}</p>
    </>
  )
}
